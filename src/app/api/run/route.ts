import { NextRequest, NextResponse } from "next/server";

export const dynamic = "force-dynamic";
export const maxDuration = 30;

const JUDGE0_URL = "https://ce.judge0.com";

/** Map of language names (as used in code fences) → Judge0 CE language IDs. */
const LANGUAGE_MAP: Record<string, number> = {
  python: 71,
  python3: 71,
  py: 71,
  javascript: 63,
  js: 63,
  node: 63,
  typescript: 74,
  ts: 74,
  tsx: 74,
  jsx: 63,
  c: 103,
  "c99": 103,
  cpp: 105,
  "c++": 105,
  cpp17: 105,
  "cpp14": 105,
  java: 91,
  go: 60,
  golang: 60,
  rust: 73,
  rs: 73,
  ruby: 72,
  rb: 72,
  php: 68,
  swift: 83,
  kotlin: 78,
  kt: 78,
  scala: 81,
  lua: 64,
  bash: 46,
  sh: 46,
  shell: 46,
  sql: 82,
  dart: 48,
  elixir: 57,
  clojure: 86,
  haskell: 61,
  hs: 61,
  perl: 85,
  r: 80,
  "racket": 84,
  "f#": 93,
  "c#": 51,
  csharp: 51,
  cs: 51,
  "objective-c": 84,
  "assembly": 45,
  nasm: 45,
  "fortran": 66,
  zig: 110,
  "nim": 96,
  "crystal": 97,
  "vb.net": 101,
};

interface RunRequest {
  code: string;
  language: string;
  input?: string;
  trace?: boolean;
}

const PYTHON_LANGS = new Set(["python", "python3", "py"]);

function buildPythonTraceWrapper(userCode: string): string {
  const b64 = Buffer.from(userCode, "utf8").toString("base64");
  return `import sys, io, json, base64, types
_USER_CODE = base64.b64decode("${b64}").decode("utf-8")
_buf = io.StringIO()
_steps = []
_MAX_STEPS = 120
_err = None

def _fmt(v):
    try:
        r = repr(v)
        return r if len(r) <= 80 else r[:77] + "..."
    except Exception:
        return "<unprintable>"

def _snap_locals(frame):
    out = {}
    for k, v in frame.f_locals.items():
        if k.startswith("__"):
            continue
        if isinstance(v, (types.ModuleType, types.FunctionType, type)):
            continue
        out[k] = _fmt(v)
    return out

def _tracer(frame, event, arg):
    if frame.f_code.co_filename != "<user>":
        return _tracer
    if event in ("line", "return"):
        if len(_steps) >= _MAX_STEPS:
            sys.settrace(None)
            return None
        _steps.append({
            "line": frame.f_lineno,
            "event": event,
            "locals": _snap_locals(frame),
            "output": _buf.getvalue(),
        })
    return _tracer

_old_out = sys.stdout
sys.stdout = _buf
_ns = {"__name__": "__main__"}
try:
    _compiled = compile(_USER_CODE, "<user>", "exec")
    sys.settrace(_tracer)
    exec(_compiled, _ns, _ns)
except Exception as _e:
    _err = f"{type(_e).__name__}: {_e}"
finally:
    sys.settrace(None)
    sys.stdout = _old_out
    if _steps:
        _steps[-1]["output"] = _buf.getvalue()
        _steps[-1]["locals"] = {k: _fmt(v) for k, v in _ns.items() if not k.startswith("__") and not isinstance(v, (types.ModuleType, types.FunctionType, type))}

print("__TRACE_JSON__:" + json.dumps({
    "steps": _steps,
    "error": _err,
    "truncated": len(_steps) >= _MAX_STEPS,
}))
`;
}

interface Judge0Response {
  stdout: string | null;
  stderr: string | null;
  compile_output: string | null;
  message: string | null;
  time: string | null;
  memory: number | null;
  status: { id: number; description: string } | null;
  token?: string;
}

export async function POST(req: NextRequest) {
  try {
    const body = (await req.json()) as RunRequest;
    const { code, language, input, trace } = body;
    if (!code || !language) {
      return NextResponse.json(
        { error: "code and language are required" },
        { status: 400 }
      );
    }
    const langLower = language.toLowerCase();
    const languageId = LANGUAGE_MAP[langLower];
    if (!languageId) {
      return NextResponse.json(
        {
          error: `Unsupported language: "${language}". Supported: ${Object.keys(LANGUAGE_MAP).join(", ")}`,
        },
        { status: 400 }
      );
    }

    const isPythonTrace = Boolean(trace && PYTHON_LANGS.has(langLower));
    const sourceToRun = isPythonTrace ? buildPythonTraceWrapper(code) : code;

    // Submit to Judge0 CE with wait=true for synchronous result.
    // Use base64 encoding to avoid UTF-8 conversion issues.
    const encodedCode = Buffer.from(sourceToRun).toString("base64");
    const encodedInput = Buffer.from(input || "").toString("base64");
    const submissionRes = await fetch(
      `${JUDGE0_URL}/submissions/?base64_encoded=true&wait=true&fields=stdout,stderr,compile_output,message,time,memory,status,token`,
      {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          source_code: encodedCode,
          language_id: languageId,
          stdin: encodedInput,
        }),
      }
    );

    if (!submissionRes.ok) {
      const text = await submissionRes.text();
      return NextResponse.json(
        { error: `Judge0 error: ${submissionRes.status} ${text}` },
        { status: 502 }
      );
    }

    const result = (await submissionRes.json()) as Judge0Response;
    // Decode base64-encoded output fields
    const decode = (s: string | null): string | null => {
      if (!s) return null;
      try {
        return Buffer.from(s, "base64").toString("utf8");
      } catch {
        return s;
      }
    };
    const stdout = decode(result.stdout);
    const stderr = decode(result.stderr);
    const compileOutput = decode(result.compile_output);
    const message = decode(result.message);

    if (isPythonTrace) {
      const marker = "__TRACE_JSON__:";
      const idx = stdout ? stdout.lastIndexOf(marker) : -1;
      if (idx !== -1 && stdout) {
        try {
          const parsed = JSON.parse(stdout.slice(idx + marker.length).trim());
          return NextResponse.json({
            steps: parsed.steps ?? [],
            error: parsed.error ?? null,
            truncated: Boolean(parsed.truncated),
            time: result.time,
          });
        } catch {
          /* fall through */
        }
      }
      return NextResponse.json(
        {
          steps: [],
          error: stderr || compileOutput || message || "Failed to trace Python code",
        },
        { status: 200 }
      );
    }

    return NextResponse.json({
      stdout,
      stderr,
      compileOutput,
      message,
      time: result.time,
      memory: result.memory,
      status: result.status,
    });
  } catch (e) {
    return NextResponse.json(
      { error: `Request failed: ${(e as Error).message}` },
      { status: 500 }
    );
  }
}
