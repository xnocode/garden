#!/usr/bin/env python3
"""
Update Apna Time Course Tracker
Reads /home/ridoy/garden/content/apna-time.md, counts checked [x] lectures,
and outputs course progress summary.
"""

import re, sys, os

MD_FILE = '/home/ridoy/garden/content/apna-time.md'

def format_hms(s):
    s = int(round(s))
    h = s // 3600
    m = (s % 3600) // 60
    sec = s % 60
    if h > 0:
        return f"{h}h {m:02d}m {sec:02d}s"
    elif m > 0:
        return f"{m}m {sec:02d}s"
    else:
        return f"{sec}s"

def parse_time_str(t_str):
    m = re.match(r'(?:(\d+):)?(\d{1,2}):(\d{2})', t_str.strip())
    if not m:
        return 0
    h = int(m.group(1)) if m.group(1) else 0
    mins = int(m.group(2))
    sec = int(m.group(3))
    return h * 3600 + mins * 60 + sec

def main():
    if not os.path.exists(MD_FILE):
        print(f"Error: {MD_FILE} not found.")
        sys.exit(1)

    with open(MD_FILE, 'r', encoding='utf-8') as f:
        content = f.read()

    total_vids = 0
    done_vids = 0
    total_sec = 0
    done_sec = 0

    lines = content.split('\n')
    for line in lines:
        m = re.search(r'-\s*\[([ xX/])\]\s*(.+?)\s*\((\d+:?\d+:\d+)\)', line)
        if m:
            checked = m.group(1).lower() == 'x'
            time_str = m.group(3)
            sec = parse_time_str(time_str)
            if sec > 0 or "00:00" in time_str:
                total_vids += 1
                total_sec += sec
                if checked:
                    done_vids += 1
                    done_sec += sec

    pct = (done_sec / total_sec * 100.0) if total_sec > 0 else 0.0
    rem_sec = max(0, total_sec - done_sec)

    print("=" * 50)
    print("  Apna Time - C++ DSA Batch Progress")
    print("=" * 50)
    print(f"  Lectures Completed: {done_vids} / {total_vids} ({pct:.1f}%)")
    print(f"  Time Completed:     {format_hms(done_sec)}")
    print(f"  Time Remaining:     {format_hms(rem_sec)}")
    print(f"  Total Course Time:  {format_hms(total_sec)}")
    print("=" * 50)

if __name__ == '__main__':
    main()
