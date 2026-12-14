---
title: ""
description: ""
author: Ridoy
visibility: public
date: 2026-11-29
updatedAt: 2026-11-29
tags: []
series: hjkhb
seriesOrder: 1
---

তোমার জন্য **Software Engineering – 30 Questions Ultra-Fast Revision Cheat Sheet** বানালাম।

এটা এমনভাবে সাজিয়েছি যেন পরীক্ষায় প্রশ্নের মধ্যে কোনো keyword দেখলেই বুঝতে পারো—কোন concept লিখতে হবে, কী কী point দিতে হবে এবং কোন example ব্যবহার করবে।

**ব্যবহার করার নিয়ম:** পুরো উত্তর মুখস্থ করবে না। শুধু `Trigger Word → Concept → Writing Points` মনে রাখবে।

# **Software Engineering – Final Cheat Sheet**

## **Part 1: Software Architecture (Q1–Q4, Q10)**

**Q1. Patient Appointment System**

Trigger: Web + Mobile + 4+1

- **Pattern:** Layered Architecture
    
- Presentation → Web/Mobile UI
    
- Business Logic → Book, Cancel, Check Doctor
    
- Data Layer → Patient, Doctor, Appointment DB
    
- **4+1 Views:**
    
    - Logical → Classes/Objects
        
    - Process → Runtime/Concurrency
        
    - Development → Modules/Packages
        
    - Physical → Servers/Devices
        
    - +1 Scenario → Patient books appointment
        
    

**মনে রাখবে:** 4 views + 1 scenario.

**Q2. Online Library – Layered vs MVC**

Trigger: Compare Layered and MVC

- Layered → Presentation, Business Logic, Data
    
- MVC → Model, View, Controller
    
- Layered → Whole system structure
    
- MVC → UI structure
    
- Conclusion → Both can work together.
    

**Drawbacks of Layered:**

1. Layer separation difficult.
    
2. Performance overhead (request passes through layers).
    
    **Q3. E-commerce UI Change**
    

Trigger: UI change / Shopping Cart / MVC

- **Use MVC**
    
- Model → Cart data, products, price, quantity
    
- View → Cart page, buttons, display
    
- Controller → Add, Remove, Update quantity
    
- UI change → Mostly View changes.
    
- Business/data logic remains separate.
    
    **Q4. Online Examination – Architectural Views**
    

Trigger: Different stakeholders / Views

- Logical → Main classes, Exam, Student, Question
    
- Process → Exam execution, submission, concurrency
    
- Development → Modules, packages
    
- Physical → Server, database, student devices
    
- Scenarios → Student takes an exam.
    

**মনে রাখবে:** Stakeholder অনুযায়ী architecture-এর আলাদা view.

**Q10. Banking – Client-Server vs Layered**

Trigger: Client-Server vs Layered

- Client-Server → Client requests, server responds.
    
- Layered → Software divided into layers.
    
- Client-Server → Deployment/communication structure.
    
- Layered → Internal code organization.
    
- Banking example → ATM/Bank server = Client-Server; UI/Logic/DB = Layered.
    

## **Part 2: SOLID, OOP & Open Source (Q5–Q9)**

**Q5. Student Result – SRP + OCP**

Trigger: SRP / OCP / Change without modifying

- **SRP:** One class = One responsibility.
    
- **OCP:** Open for extension, closed for modification.
    
- ResultCalculator → Calculate result
    
- ResultPrinter → Display result
    
- ResultSaver → Save result
    
- New grading rule → Extend without modifying existing stable code.
    

**Shortcut:** SRP = One job. OCP = Extend, don't modify.

**Q6. Food Delivery – OOP Concepts**

Trigger: Encapsulation / Inheritance / Polymorphism

- **Encapsulation** → Hide data, use methods.
    
- **Inheritance** → Child class gets parent properties.
    
- **Polymorphism** → Same method, different behavior.
    
- Example:
    
    - Payment → private balance/data
        
    - User → Customer, DeliveryPerson
        
    - pay() → CashPayment, CardPayment, MobilePayment
        
    

**Shortcut:** Hide / Reuse / Different behavior.

**Q7. One Class: Login + Email + Report**

Trigger: God Class / Low Cohesion / SRP Violation

- Problem → One class has too many responsibilities.
    
- SRP violation.
    
- Low cohesion.
    
- Difficult to test and maintain.
    
- Solution:
    
    - LoginManager → Login
        
    - EmailService → Send email
        
    - ReportGenerator → Generate report
        
    

**Shortcut:** One big class → Split into single-purpose classes.

**Q8. Open-Source Component Challenges**

Trigger: Challenges / Problems / Risks of reuse

1. License → Legal restrictions.
    
2. Quality & Security → Bugs, vulnerabilities.
    
3. Support & Maintenance → No guarantee of updates.
    
4. Compatibility → Version/API changes.
    

**Shortcut:** License + Quality + Support + Compatibility.

**Q9. Startup Releasing Open-Source Software**

Trigger: Advantages + Risks + License + Community

- Advantages → Community contribution, visibility, trust, faster improvement.
    
- Risks → Security issues, competitors, support cost, loss of control.
    
- License → Apache 2.0 (permissive, includes patent grant).
    
- Community → Documentation, issue tracking, contribution guidelines, code review.
    

**Shortcut:** Benefits + Risks + License + Community.

## **Part 3: Legacy Software & Maintenance (Q21–Q28)**

**Q21. Risks of Modifying Legacy Code**

Trigger: Old code / Unknown dependencies / Modification risk

1. Poor documentation → Hard to understand.
    
2. Hidden dependencies → Unexpected side effects.
    
3. Ripple effect → One change breaks another part.
    
4. Lack of knowledge → Developers may misunderstand code.
    

**Shortcut:** Documentation + Dependencies + Ripple Effect.

**Q22. Poor Documentation + No Experienced Developers**

Trigger: Payroll / Poor documentation / No expert

- Difficult to understand old code.
    
- More time required for maintenance.
    
- Higher chance of errors.
    
- Knowledge loss.
    
- Solution → Documentation, training, code review, knowledge transfer.
    

**Shortcut:** Understand difficulty → More cost → More errors → Documentation/training.

**Q23. Types of Software Maintenance**

Trigger: Corrective / Adaptive / Perfective / Preventive

|Type|Keyword|Meaning|
|---|---|---|
|Corrective|Bug|Fix errors|
|Adaptive|Environment|OS/Hardware/Law change|
|Perfective|Improve|New feature/performance|
|Preventive|Future|Avoid future problems|

**Shortcut:** Bug / Environment / Improvement / Prevention.

**Q24. Regression Testing + Configuration Management**

Trigger: After modification / Existing features / Version control

- Regression Testing → Check old features still work after changes.
    
- Configuration Management → Control versions and changes.
    
- Maintain version history.
    
- Track changes.
    
- Prevent incorrect releases.
    

**Shortcut:** Regression = Retest old functions. Configuration = Track changes.

**Q25. Wrapping Legacy Hospital Billing System**

Trigger: Legacy system / Minimum risk / Wrapper

- Keep old system working.
    
- Create a wrapper/API around it.
    
- New system communicates through wrapper.
    
- Avoid changing old code directly.
    
- Test integration and maintain backup.
    

**Shortcut:** Keep old system + Wrapper + API + Test = Lower risk.

**Q26. Re-engineering vs Refactoring**

Trigger: Difference / Improve old software

- **Re-engineering** → Analyze and transform an existing system to improve maintainability/structure.
    
- **Refactoring** → Improve internal code structure without changing external behavior.
    
- Re-engineering → Wider system-level activity.
    
- Refactoring → Code-level improvement.
    

**Shortcut:** Re-engineering = System. Refactoring = Code.

**Q27. Scrap / Leave / Re-engineer / Replace**

Trigger: Decision about legacy system's future

- Scrap → No longer useful.
    
- Leave unchanged → Works well, low maintenance cost.
    
- Re-engineer → Valuable but poor structure.
    
- Replace → Cannot meet requirements; replacement is worthwhile.
    

**Shortcut:** Value + Quality + Cost + Business need.

**Q28. Why Maintenance Cost > Development Cost?**

Trigger: Maintenance cost / Reduce cost

**Reasons:**

- Long system lifetime.
    
- Requirement changes.
    
- Poor documentation.
    
- Old technology.
    
- Dependency and compatibility problems.
    

**Reduce cost:**

- Good documentation.
    
- Modular design.
    
- Automated testing.
    
- Configuration management.
    
- Regular refactoring.
    

**Shortcut:** Reasons + Cost reduction methods.

## **Part 4: Software Reuse & Component Engineering (Q29–Q34)**

**Q29. Several E-commerce Apps – Software Product Line**

Trigger: Multiple similar applications / Common features

- Software Product Line (SPL).
    
- Common core → Login, Cart, Payment.
    
- Variable features → Different themes, shipping, payment options.
    
- Reuse common components.
    
- Customize for each application.
    

**Shortcut:** Common core + Variable features.

**Q30. Advantages of CBSE**

Trigger: Component-Based Software Engineering / Benefits

- Reusability.
    
- Reduced development time and cost.
    
- Improved reliability (tested components).
    
- Easier maintenance.
    
- Independent component replacement.
    

**Shortcut:** Reuse + Time + Cost + Reliability + Maintenance.

**Q31. Problems of Software Reuse**

Trigger: Reuse problems / Barriers

- Maintenance cost.
    
- Lack of tool support.
    
- Not Invented Here (NIH) syndrome.
    
- Compatibility/integration issues.
    
- Licensing restrictions.
    

**Shortcut:** Maintenance + Tools + NIH + Compatibility + License.

**Q32. SPL vs Application Framework**

Trigger: Compare SPL and Framework / Spring / Django

- SPL → Family of related products with common core and variable features.
    
- Framework → Reusable structure for building applications.
    
- SPL → Product family/business domain.
    
- Framework → Application development structure.
    
- Example → E-commerce product family vs Django framework.
    

**Shortcut:** SPL = Product family. Framework = Reusable application structure.

**Q33. Reuse + Customization in Online Shopping Systems**

Trigger: Similar systems but different requirements

1. Identify common features.
    
2. Build reusable core components.
    
3. Select/configure components.
    
4. Customize variable features.
    
5. Add special features when needed.
    

**Shortcut:** Common → Component → Configure → Customize.

**Q34. Levels of Software Reuse**

Trigger: Levels / Types of reuse

- Abstraction reuse → Reuse design/knowledge.
    
- Object reuse → Reuse classes/objects.
    
- Component reuse → Reuse components/packages.
    
- System reuse → Reuse complete applications/systems.
    

**Shortcut:** Idea → Object → Component → Whole System.

## **Part 5: Risk Management & Software Quality (Q35–Q40)**

**Q35. Hospital Project Risks – Classification + Mitigation**

Trigger: Risk classification / Developer resigns / Server capacity

|Situation|Risk type|
|---|---|
|Key developer resigns|Project Risk|
|Requirement changes|Project Risk|
|Insufficient server capacity|Product Risk|

**Mitigation:**

- Developer leaves → Backup developer, documentation, knowledge sharing.
    
- Requirement changes → Change control, regular communication.
    
- Server capacity → Load testing, capacity planning, scaling.
    

**Shortcut:** People/time/change = Project. Product performance = Product.

**Q36. Risk Management Process**

Trigger: Identify / Analyze / Plan / Monitor

1. Risk Identification → Find possible risks.
    
2. Risk Analysis → Probability + Impact.
    
3. Risk Planning → Avoid, reduce, transfer, contingency.
    
4. Risk Monitoring → Track risks regularly.
    

**Shortcut:** Find → Analyze → Plan → Monitor.

**Q37. Software Quality Assurance (SQA) Activities**

Trigger: Prevent defects / Billing / Performance / Security

- Reviews & Inspections → Find design/code defects.
    
- Testing → Find functional errors.
    
- Audits → Check standards and processes.
    
- Standards → Follow coding/design rules.
    
- Security testing → Find vulnerabilities.
    
- Performance testing → Check speed/load.
    

**Shortcut:** Review + Test + Audit + Standards.

**Q38. QA vs QC vs Testing**

Trigger: Difference between QA, QC, Testing

|Term|Main idea|
|---|---|
|QA|Prevent defects; process-focused|
|QC|Detect defects; product-focused|
|Testing|Execute software to find defects|

**Shortcut:** QA = Prevent. QC = Check product. Testing = Run software.

**Q39. Reviews & Inspections vs Testing**

Trigger: Inspection / Review / Static vs Dynamic

- Review/Inspection → Examine code/documents without running software.
    
- Testing → Execute software to find defects.
    
- Inspection → Formal review with checklist.
    
- Inspection steps → Planning → Preparation → Meeting → Rework → Follow-up.
    
- Both are needed; inspection does not replace testing.
    

**Shortcut:** Inspection = Static. Testing = Dynamic.

**Q40. Metrics + ISO 9001 + CMMI**

Trigger: Metrics / Quality standards / ISO / CMMI

- Product Metrics → Measure software product (size, defects, performance).
    
- Process Metrics → Measure development process (time, defect rate).
    
- ISO 9001 → Quality Management System standard.
    
- CMMI → Process maturity and improvement model.
    
- Metrics → Measure quality.
    
- Standards → Guide and improve processes.
    

**Shortcut:** Product + Process + ISO + CMMI.

# **এক নজরে সব ৩০টি Trigger Word**

পরীক্ষার আগে এই তালিকাটা কয়েকবার পড়বে।

|Question keyword|মাথায় আসবে|
|---|---|
|Web + Mobile|Layered Architecture|
|4+1|Logical, Process, Development, Physical, Scenario|
|MVC|Model, View, Controller|
|Client-Server|Request, Response|
|SRP|One responsibility|
|OCP|Extend, don't modify|
|Encapsulation|Data hiding|
|Inheritance|Reuse parent properties|
|Polymorphism|Same method, different behavior|
|God Class|Split responsibilities|
|Open Source|License, Quality, Support|
|Legacy Risk|Documentation, Dependencies|
|Maintenance Types|Corrective, Adaptive, Perfective, Preventive|
|Regression|Retest old features|
|Configuration|Version/change control|
|Wrapper|Protect old system|
|Re-engineering|Improve existing system|
|Refactoring|Improve internal code|
|Scrap/Replace|Value, Quality, Cost|
|Maintenance Cost|Long-term changes|
|SPL|Common core + Variation|
|CBSE|Reusable components|
|NIH|Not Invented Here|
|Framework|Reusable structure|
|Reuse Levels|Abstraction → Object → Component → System|
|Risk Classification|Project vs Product|
|Risk Process|Identify → Analyze → Plan → Monitor|
|SQA|Review, Test, Audit, Standards|
|QA/QC|Prevent vs Detect|
|Inspection|Static review|
|Metrics|Product vs Process|
|ISO 9001|Quality Management|
|CMMI|Process Maturity|

# **পরীক্ষায় যেকোনো Scenario Question লেখার Formula**

যদি প্রশ্নে নতুন কোনো system বা scenario দেয়, এই structure অনুসরণ করবে:

1. **Definition/Concept:** প্রথমে concept-এর সংজ্ঞা।
    
2. **Selection:** কোন architecture, principle বা method ব্যবহার করবে।
    
3. **Application:** প্রশ্নের system-এ কীভাবে কাজ করবে।
    
4. **Reasons:** কেন এটা ভালো—২/৩টি কারণ।
    
5. **Example/Conclusion:** ছোট example দিয়ে শেষ।
    

**একটা গুরুত্বপূর্ণ কথা:** শুধু keyword লিখলে full marks পাওয়া যাবে না। Keyword দেখে সঠিক concept চিনে নিয়ে প্রতিটি point-এর পাশে ১–২ লাইনের explanation এবং প্রশ্নের scenario অনুযায়ী example লিখবে।

আর তোমার HTML guide-এর শেষ অংশে থাকা কিছু course-outline topic—যেমন Distributed Systems, SOA, RESTful Services, COCOMO, Project Planning—এই ৩০টি প্রশ্নের মধ্যে সরাসরি নেই। তাই এই cheat sheet সেগুলো cover করছে না।