# 120-DAY CYBERSECURITY JOB-READY COMMAND CENTER

> Converted from `updated_120_day_cybersecurity_tracker.xlsx`. One section per sheet, cell text unchanged. Formulas are kept as written; row numbers in them match the original sheet (header = row 1).

## Dashboard

| Row | A | B | D |
|---|---|---|---|
| 2 | Start date |  | Daily study allocation (4h 30m) |
| 3 | Primary job outcome | Entry-level SOC / Blue Team role | Theory — 45 min |
| 4 | Main specialization | SOC Analyst L1 / Security Operations | Hands-on labs — 90 min |
| 5 | Supporting tracks | Cloud • Offensive • GRC • DevSecOps • AI Security | Project / investigation — 60 min |
| 6 | Plan completion | `=COUNTIF('Daily Log'!G2:G121,"Completed")/120` | Notes & documentation — 30 min |
| 7 | Days completed | `=COUNTIF('Daily Log'!G2:G121,"Completed")` | Interview prep — 15 min |
| 8 | Study hours logged | `=SUM('Daily Log'!H2:H121)` | 6 focused days + 1 review/rest day |
| 9 | Weekly reviews completed | `=COUNTIF('Weekly Reviews'!H2:H18,"Completed")` | 70% practical learning target |
| 10 | Labs completed | `=COUNTIF('Labs & Resources'!G2:G151,"Completed")` |  |
| 11 | Projects completed | `=COUNTIF(Projects!F2:F11,"Completed")` |  |
| 12 | Applications sent | `=COUNTIF('Job Applications'!F2:F201,"Applied")+COUNTIF('Job Applications'!F2:F201,"Assessment")+COUNTIF('Job Applications'!F2:F201,"Interview")+COUNTIF('Job Applications'!F2:F201,"Offer")+COUNTIF('Job Applications'!F2:F201,"Rejected")+COUNTIF('Job Applications'!F2:F201,"No response")` | Job search from Day 1 |
| 13 | Interviews | `=COUNTIF('Job Applications'!F2:F201,"Interview")+COUNTIF('Job Applications'!F2:F201,"Offer")` | Track suitable entry-level roles weekly. |
| 14 |  |  | Apply when you meet core requirements; don't wait until Day 120. |
| 15 |  |  | Targets: SOC L1, Security Operations/Monitoring, Junior Cybersecurity, Vulnerability Analyst, Cloud Security Associate, Junior GRC. |
| 16 |  |  | Log every application, follow-up and interview. |

## 120-Day Plan

| Day | Phase | Daily Topic | What You Must Understand | Hands-on Task / Output | Weekly Review Due? |
|---|---|---|---|---|---|
| 1 | Foundations | Networking refresh: OSI, TCP/IP, ports | Explain packet flow and common ports | THM networking; ports cheat sheet |  |
| 2 | Foundations | DNS, DHCP, ARP and routing | Trace DNS lookup; explain DHCP/ARP | nslookup/dig, ipconfig/ip; document flow |  |
| 3 | Foundations | HTTP/HTTPS, TLS and proxies | Requests, certificates, TLS | Inspect safe HTTP(S) request in browser tools |  |
| 4 | Foundations | Subnetting and firewalls | CIDR, private/public IPs, ACLs | Subnet exercises; sample firewall rules |  |
| 5 | Foundations | Linux security essentials | Users, groups, permissions, processes | Linux CLI lab; audit permissions |  |
| 6 | Foundations | Linux logs and systemd | journald, auth logs, services | Review auth logs and failed SSH logins |  |
| 7 | Foundations | Windows fundamentals | Users, groups, services, processes | Explore Windows tools and services | Yes |
| 8 | Foundations | Windows Event Logs | Security/System/Application logs | Inspect Event Viewer and record security events |  |
| 9 | Foundations | Active Directory basics | Domains, DCs, users, groups, GPO, Kerberos | THM AD fundamentals; draw AD layout |  |
| 10 | Foundations | Identity and access management | Authentication, authorization, MFA, least privilege | Build sample IAM access matrix |  |
| 11 | Foundations | Security principles and threat models | CIA, defense in depth, zero trust | Threat-model a small web app |  |
| 12 | Foundations | Cryptography essentials | Hashing, encryption, signatures, PKI | Compare hash vs encryption; verify hashes |  |
| 13 | Foundations | Security tools orientation | Wireshark, Nmap, Sysmon, SIEM concepts | Safe local discovery; inspect sample logs |  |
| 14 | Foundations | Checkpoint 1: foundations | Explain networking, Linux, Windows and IAM | Timed quiz + practical; record gaps | Yes |
| 15 | IAM & AppSec | Authentication attacks and defenses | Password attacks, MFA, credential hygiene | THM identity room; document mitigations |  |
| 16 | IAM & AppSec | Windows authentication and Kerberos | NTLM vs Kerberos; ticket flow | Diagram Kerberos authentication |  |
| 17 | IAM & AppSec | Active Directory enumeration | Users, groups, shares, domain info | Guided THM/HTB AD lab |  |
| 18 | IAM & AppSec | Privilege and access control | Linux sudo, Windows privileges, ACLs | Audit lab machine permissions |  |
| 19 | IAM & AppSec | Web application architecture | Client/server, sessions, cookies, trust boundaries | Diagram a simple web app |  |
| 20 | IAM & AppSec | OWASP Top 10 overview | Injection, access control, crypto, misconfiguration | PortSwigger beginner labs |  |
| 21 | IAM & AppSec | SQL injection | Detection, impact, parameterized queries | Beginner SQLi labs; remediation notes | Yes |
| 22 | IAM & AppSec | Cross-site scripting | Reflected, stored, DOM XSS; output encoding | PortSwigger XSS labs |  |
| 23 | IAM & AppSec | Broken access control / IDOR | Authorization and object-level access | Complete access-control labs |  |
| 24 | IAM & AppSec | SSRF and file inclusion | Server-side request risks and file handling | Safe labs; list defensive controls |  |
| 25 | IAM & AppSec | API security basics | API auth, rate limits, schema validation | Review API security checklist |  |
| 26 | IAM & AppSec | Vulnerability assessment workflow | Scope, discovery, validation, severity, reporting | Safe lab scan; triage findings |  |
| 27 | IAM & AppSec | CVSS and prioritization | Exploitability, impact, business context | Score sample findings |  |
| 28 | IAM & AppSec | Checkpoint 2: identity and web security | Explain AD, IAM, OWASP and assessment | Mini web assessment report | Yes |
| 29 | SOC & SIEM | SOC roles and alert lifecycle | L1/L2 roles, triage, escalation | Draw SOC alert lifecycle |  |
| 30 | SOC & SIEM | Logging and telemetry | Windows, Linux, network, cloud sources | Build log-source inventory |  |
| 31 | SOC & SIEM | Windows event monitoring | Logons, accounts, process and policy events | Analyze sample Windows events |  |
| 32 | SOC & SIEM | Linux log monitoring | auth.log, syslog, auditd, SSH | Find suspicious patterns in sample logs |  |
| 33 | SOC & SIEM | Network traffic analysis | DNS, HTTP, TLS, connection metadata | Wireshark PCAP analysis |  |
| 34 | SOC & SIEM | Wireshark filters | Display filters, conversations, endpoints | Save 10 useful filters |  |
| 35 | SOC & SIEM | SIEM architecture | Ingestion, parsing, normalization, correlation | Sketch SIEM data pipeline | Yes |
| 36 | SOC & SIEM | Splunk fundamentals | Search, fields, indexes, time ranges | Splunk intro exercises |  |
| 37 | SOC & SIEM | Splunk SPL practice | stats, timechart, top, rare | Failed-login and top-source searches |  |
| 38 | SOC & SIEM | Wazuh fundamentals | Agents, manager, rules, dashboards | Set up or explore Wazuh lab |  |
| 39 | SOC & SIEM | Detection engineering basics | Indicators, thresholds, false positives | Draft 3 basic detections |  |
| 40 | SOC & SIEM | Alert triage methodology | Validate, enrich, scope, classify, escalate | Triage 5 sample alerts |  |
| 41 | SOC & SIEM | Phishing analysis | Headers, URLs, attachments, sender reputation | Analyze safe phishing sample |  |
| 42 | SOC & SIEM | Email security | SPF, DKIM, DMARC and mail flow | Explain suspicious email validation | Yes |
| 43 | SOC & SIEM | Malware alert triage | Hashes, reputation, behavior, sandbox concepts | Investigate benign sample metadata |  |
| 44 | SOC & SIEM | Endpoint detection concepts | EDR telemetry, process trees, persistence | Analyze sample process tree |  |
| 45 | SOC & SIEM | MITRE ATT&CK fundamentals | Tactics, techniques, procedures | Map 5 behaviors to ATT&CK |  |
| 46 | SOC & SIEM | Threat intelligence basics | IOC, TTP, feeds, confidence and context | Enrich sample indicators |  |
| 47 | SOC & SIEM | IOC investigation | IP, domain, URL, hash pivoting | Create IOC enrichment worksheet |  |
| 48 | SOC & SIEM | Brute-force detection | Authentication patterns and thresholds | Build repeated-failure detection query |  |
| 49 | SOC & SIEM | Suspicious PowerShell | Encoded commands, script logging, execution | Review safe sample logs | Yes |
| 50 | SOC & SIEM | Lateral movement indicators | Remote services, admin shares, logon patterns | Build investigation checklist |  |
| 51 | SOC & SIEM | Persistence indicators | Scheduled tasks, services, startup locations | Create persistence triage checklist |  |
| 52 | SOC & SIEM | AWS security monitoring | CloudTrail, GuardDuty, Security Hub, Config | Inspect sample CloudTrail events |  |
| 53 | SOC & SIEM | SIEM use-case design | Objective, source, logic, tuning, validation | Write 2 use cases and test scenarios |  |
| 54 | SOC & SIEM | False positives and tuning | Baselines, exclusions, precision and recall | Tune a noisy sample detection |  |
| 55 | SOC & SIEM | SOC case documentation | Evidence, timeline, impact, recommendations | Write incident ticket |  |
| 56 | SOC & SIEM | Checkpoint 3: SOC practical | End-to-end triage and escalation | LetsDefend/CyberDefenders investigation | Yes |
| 57 | IR, DFIR & Hunting | Incident response lifecycle | Prepare, detect, contain, eradicate, recover | Create IR checklist |  |
| 58 | IR, DFIR & Hunting | Severity and communication | Impact, urgency, escalation, updates | Draft incident status update |  |
| 59 | IR, DFIR & Hunting | Evidence handling | Integrity, chain of custody, timestamps | Create evidence log template |  |
| 60 | IR, DFIR & Hunting | Disk forensics foundations | Images, partitions, file systems, artifacts | Guided forensic image exercise |  |
| 61 | IR, DFIR & Hunting | Autopsy workflow | Ingest, timeline, keyword and artifact review | Beginner Autopsy exercise |  |
| 62 | IR, DFIR & Hunting | FTK Imager concepts | Acquisition, verification and image formats | Document safe acquisition and hashing |  |
| 63 | IR, DFIR & Hunting | Windows forensic artifacts | Registry, Prefetch, LNK, Amcache, event logs | Build artifact reference sheet | Yes |
| 64 | IR, DFIR & Hunting | Browser and user activity | History, downloads, cookies, artifacts | Analyze sample browser artifacts |  |
| 65 | IR, DFIR & Hunting | Memory forensics foundations | RAM, processes, network connections | Learn Volatility workflow |  |
| 66 | IR, DFIR & Hunting | Volatility practical | Process list, command line, network artifacts | Guided memory forensics lab |  |
| 67 | IR, DFIR & Hunting | Timeline analysis | Normalize timestamps and correlate events | Build incident timeline |  |
| 68 | IR, DFIR & Hunting | Ransomware investigation | Initial access, execution, impact, recovery | Analyze simulated ransomware case |  |
| 69 | IR, DFIR & Hunting | Threat hunting methodology | Hypothesis, data source, query, validation | Write 3 hunt hypotheses |  |
| 70 | IR, DFIR & Hunting | Hunt with ATT&CK | Behavior-led hunting and data requirements | Map hunt to ATT&CK | Yes |
| 71 | IR, DFIR & Hunting | DFIR case report | Executive summary, evidence, timeline, conclusion | Produce investigation report |  |
| 72 | IR, DFIR & Hunting | Checkpoint 4: investigation | End-to-end incident investigation | CyberDefenders challenge + review |  |
| 73 | Cloud & Containers | Cloud shared responsibility | Provider vs customer responsibilities | Create responsibility matrix |  |
| 74 | Cloud & Containers | AWS IAM security | Users, roles, policies, trust relationships | Review least-privilege policy examples |  |
| 75 | Cloud & Containers | AWS network security | VPC, subnets, route tables, security groups | Draw secure VPC layout |  |
| 76 | Cloud & Containers | AWS logging and detection | CloudTrail, GuardDuty, Security Hub, Config | Design cloud alert triage flow |  |
| 77 | Cloud & Containers | Cloud storage security | S3 policies, public access, encryption | Audit sample S3 configurations | Yes |
| 78 | Cloud & Containers | Compute and workload security | EC2 hardening, patching, metadata service | Create EC2 hardening checklist |  |
| 79 | Cloud & Containers | Container security | Images, registries, runtime, secrets | Scan sample container image |  |
| 80 | Cloud & Containers | Docker security | Least privilege, capabilities, secrets, network | Harden simple Docker deployment |  |
| 81 | Cloud & Containers | Kubernetes security | RBAC, namespaces, network policies, secrets | Review Kubernetes security checklist |  |
| 82 | Cloud & Containers | Infrastructure as Code security | Terraform risks, state, secrets, drift | Review Terraform plan for risks |  |
| 83 | Cloud & Containers | Cloud incident response | Credential exposure, public bucket, suspicious API calls | Write cloud response playbook |  |
| 84 | Cloud & Containers | Cloud compliance basics | Evidence, controls, configuration baselines | Map 5 controls to evidence | Yes |
| 85 | Cloud & Containers | Cloud security architecture | Defense in depth and secure design | Diagram secure AWS environment |  |
| 86 | Cloud & Containers | Checkpoint 5: cloud review | Review AWS, containers and IaC security | Complete cloud-focused lab |  |
| 87 | Vuln, GRC & DevSecOps | Vulnerability management lifecycle | Inventory, scan, validate, prioritize, remediate | Create vulnerability workflow |  |
| 88 | Vuln, GRC & DevSecOps | Scanner results and triage | Authenticated scans, false positives | Triage sample scanner output |  |
| 89 | Vuln, GRC & DevSecOps | Patch and remediation management | SLAs, exceptions, verification | Build remediation tracker |  |
| 90 | Vuln, GRC & DevSecOps | ISO 27001 overview | ISMS, clauses, Annex A controls | Map business process to controls |  |
| 91 | Vuln, GRC & DevSecOps | Risk assessment | Assets, threats, vulnerabilities, likelihood, impact | Create risk register | Yes |
| 92 | Vuln, GRC & DevSecOps | Risk treatment | Avoid, mitigate, transfer, accept | Write treatment plans |  |
| 93 | Vuln, GRC & DevSecOps | NIST CSF | Govern, Identify, Protect, Detect, Respond, Recover | Map controls to NIST CSF |  |
| 94 | Vuln, GRC & DevSecOps | Policies and procedures | Policy hierarchy, standards, procedures, evidence | Draft acceptable-use policy outline |  |
| 95 | Vuln, GRC & DevSecOps | Access reviews and audits | Joiner/mover/leaver, evidence, control testing | Create access-review checklist |  |
| 96 | Vuln, GRC & DevSecOps | Third-party/vendor risk | Due diligence, questionnaires, criticality | Sample vendor assessment |  |
| 97 | Vuln, GRC & DevSecOps | DevSecOps fundamentals | Shift left, CI/CD security gates | Map checks into pipeline |  |
| 98 | Vuln, GRC & DevSecOps | SAST, DAST and dependency scanning | Purpose, limits and remediation | Review pipeline security findings | Yes |
| 99 | Vuln, GRC & DevSecOps | Secrets and supply-chain security | Secret scanning, SBOM, dependency risk | Create secure CI/CD checklist |  |
| 100 | Vuln, GRC & DevSecOps | AI security and AI risk basics | Prompt injection, data leakage, model and supply-chain risks | Threat-model an AI system |  |
| 101 | Vuln, GRC & DevSecOps | Checkpoint 6: risk and controls | Combine vulnerability, GRC and DevSecOps | Mini risk assessment and remediation plan |  |
| 102 | Capstone & Job Search | Capstone selection and scope | Choose SOC/DFIR primary capstone | Write scope, objectives and deliverables |  |
| 103 | Capstone & Job Search | Capstone evidence and data | Collect safe lab evidence and define sources | Create evidence folder and log |  |
| 104 | Capstone & Job Search | Capstone investigation / assessment | Perform analysis using chosen workflow | Record findings and evidence |  |
| 105 | Capstone & Job Search | Capstone detection / controls | Create detections, controls or remediation actions | Document logic and validation | Yes |
| 106 | Capstone & Job Search | Capstone report writing | Executive summary, findings, impact, recommendations | Draft report v1 |  |
| 107 | Capstone & Job Search | Capstone quality review | Reproduce steps, verify evidence and conclusions | Self-review and fix gaps |  |
| 108 | Capstone & Job Search | Portfolio: Linux hardening / PCAP / web | Polish supporting project evidence | Publish README and screenshots |  |
| 109 | Capstone & Job Search | Portfolio: Wazuh SOC lab | Document deployment, detections and triage | Publish SOC lab case study |  |
| 110 | Capstone & Job Search | Portfolio: Splunk detections | Document SPL searches and use cases | Publish detection pack |  |
| 111 | Capstone & Job Search | Portfolio: phishing / IR case | Present evidence, timeline and response | Publish incident report |  |
| 112 | Capstone & Job Search | Portfolio: cloud security review | Present architecture and remediations | Publish cloud review | Yes |
| 113 | Capstone & Job Search | Portfolio: vulnerability report | Show prioritization and remediation | Publish professional report |  |
| 114 | Capstone & Job Search | Portfolio: DevSecOps / AI risk | Show pipeline controls and AI risk assessment | Publish case study |  |
| 115 | Capstone & Job Search | Resume and LinkedIn alignment | ATS keywords, honest project bullets, target roles | Update resume and LinkedIn |  |
| 116 | Capstone & Job Search | Interview: SOC and security basics | Networking, logs, SIEM, triage and escalation | Practice 15 questions aloud |  |
| 117 | Capstone & Job Search | Interview: DFIR, cloud and GRC | Evidence, IAM, risk, ISO/NIST scenarios | Practice 15 scenarios |  |
| 118 | Capstone & Job Search | Final mock and 120-day review | Explain every skill and project honestly | Mock interview + next 30-day plan |  |
| 119 | Capstone & Job Search | Job search execution | Build a focused shortlist and tailor applications | Submit targeted applications and record role keywords | Yes |
| 120 | Capstone & Job Search | Mock interview + follow-up | Practice clear STAR and technical explanations | Complete mock interview; send follow-ups and log outcomes | Yes |

## Daily Log

Allowed values for **Status**: Not started, In progress, Completed, Skipped  

| Day | Planned Date | Actual Date | Topic / Focus | What I Practiced | Evidence / Notes URL | Status | Hours | Confidence (1–5) | Blocker / Next Action |
|---|---|---|---|---|---|---|---|---|---|
| 1 | `=IF(Dashboard!$B$2="","",Dashboard!$B$2+A2-1)` |  | Networking refresh: OSI, TCP/IP, ports |  |  | Not started | 0 |  |  |
| 2 | `=IF(Dashboard!$B$2="","",Dashboard!$B$2+A3-1)` |  | DNS, DHCP, ARP and routing |  |  | Not started | 0 |  |  |
| 3 | `=IF(Dashboard!$B$2="","",Dashboard!$B$2+A4-1)` |  | HTTP/HTTPS, TLS and proxies |  |  | Not started | 0 |  |  |
| 4 | `=IF(Dashboard!$B$2="","",Dashboard!$B$2+A5-1)` |  | Subnetting and firewalls |  |  | Not started | 0 |  |  |
| 5 | `=IF(Dashboard!$B$2="","",Dashboard!$B$2+A6-1)` |  | Linux security essentials |  |  | Not started | 0 |  |  |
| 6 | `=IF(Dashboard!$B$2="","",Dashboard!$B$2+A7-1)` |  | Linux logs and systemd |  |  | Not started | 0 |  |  |
| 7 | `=IF(Dashboard!$B$2="","",Dashboard!$B$2+A8-1)` |  | Windows fundamentals |  |  | Not started | 0 |  |  |
| 8 | `=IF(Dashboard!$B$2="","",Dashboard!$B$2+A9-1)` |  | Windows Event Logs |  |  | Not started | 0 |  |  |
| 9 | `=IF(Dashboard!$B$2="","",Dashboard!$B$2+A10-1)` |  | Active Directory basics |  |  | Not started | 0 |  |  |
| 10 | `=IF(Dashboard!$B$2="","",Dashboard!$B$2+A11-1)` |  | Identity and access management |  |  | Not started | 0 |  |  |
| 11 | `=IF(Dashboard!$B$2="","",Dashboard!$B$2+A12-1)` |  | Security principles and threat models |  |  | Not started | 0 |  |  |
| 12 | `=IF(Dashboard!$B$2="","",Dashboard!$B$2+A13-1)` |  | Cryptography essentials |  |  | Not started | 0 |  |  |
| 13 | `=IF(Dashboard!$B$2="","",Dashboard!$B$2+A14-1)` |  | Security tools orientation |  |  | Not started | 0 |  |  |
| 14 | `=IF(Dashboard!$B$2="","",Dashboard!$B$2+A15-1)` |  | Checkpoint 1: foundations |  |  | Not started | 0 |  |  |
| 15 | `=IF(Dashboard!$B$2="","",Dashboard!$B$2+A16-1)` |  | Authentication attacks and defenses |  |  | Not started | 0 |  |  |
| 16 | `=IF(Dashboard!$B$2="","",Dashboard!$B$2+A17-1)` |  | Windows authentication and Kerberos |  |  | Not started | 0 |  |  |
| 17 | `=IF(Dashboard!$B$2="","",Dashboard!$B$2+A18-1)` |  | Active Directory enumeration |  |  | Not started | 0 |  |  |
| 18 | `=IF(Dashboard!$B$2="","",Dashboard!$B$2+A19-1)` |  | Privilege and access control |  |  | Not started | 0 |  |  |
| 19 | `=IF(Dashboard!$B$2="","",Dashboard!$B$2+A20-1)` |  | Web application architecture |  |  | Not started | 0 |  |  |
| 20 | `=IF(Dashboard!$B$2="","",Dashboard!$B$2+A21-1)` |  | OWASP Top 10 overview |  |  | Not started | 0 |  |  |
| 21 | `=IF(Dashboard!$B$2="","",Dashboard!$B$2+A22-1)` |  | SQL injection |  |  | Not started | 0 |  |  |
| 22 | `=IF(Dashboard!$B$2="","",Dashboard!$B$2+A23-1)` |  | Cross-site scripting |  |  | Not started | 0 |  |  |
| 23 | `=IF(Dashboard!$B$2="","",Dashboard!$B$2+A24-1)` |  | Broken access control / IDOR |  |  | Not started | 0 |  |  |
| 24 | `=IF(Dashboard!$B$2="","",Dashboard!$B$2+A25-1)` |  | SSRF and file inclusion |  |  | Not started | 0 |  |  |
| 25 | `=IF(Dashboard!$B$2="","",Dashboard!$B$2+A26-1)` |  | API security basics |  |  | Not started | 0 |  |  |
| 26 | `=IF(Dashboard!$B$2="","",Dashboard!$B$2+A27-1)` |  | Vulnerability assessment workflow |  |  | Not started | 0 |  |  |
| 27 | `=IF(Dashboard!$B$2="","",Dashboard!$B$2+A28-1)` |  | CVSS and prioritization |  |  | Not started | 0 |  |  |
| 28 | `=IF(Dashboard!$B$2="","",Dashboard!$B$2+A29-1)` |  | Checkpoint 2: identity and web security |  |  | Not started | 0 |  |  |
| 29 | `=IF(Dashboard!$B$2="","",Dashboard!$B$2+A30-1)` |  | SOC roles and alert lifecycle |  |  | Not started | 0 |  |  |
| 30 | `=IF(Dashboard!$B$2="","",Dashboard!$B$2+A31-1)` |  | Logging and telemetry |  |  | Not started | 0 |  |  |
| 31 | `=IF(Dashboard!$B$2="","",Dashboard!$B$2+A32-1)` |  | Windows event monitoring |  |  | Not started | 0 |  |  |
| 32 | `=IF(Dashboard!$B$2="","",Dashboard!$B$2+A33-1)` |  | Linux log monitoring |  |  | Not started | 0 |  |  |
| 33 | `=IF(Dashboard!$B$2="","",Dashboard!$B$2+A34-1)` |  | Network traffic analysis |  |  | Not started | 0 |  |  |
| 34 | `=IF(Dashboard!$B$2="","",Dashboard!$B$2+A35-1)` |  | Wireshark filters |  |  | Not started | 0 |  |  |
| 35 | `=IF(Dashboard!$B$2="","",Dashboard!$B$2+A36-1)` |  | SIEM architecture |  |  | Not started | 0 |  |  |
| 36 | `=IF(Dashboard!$B$2="","",Dashboard!$B$2+A37-1)` |  | Splunk fundamentals |  |  | Not started | 0 |  |  |
| 37 | `=IF(Dashboard!$B$2="","",Dashboard!$B$2+A38-1)` |  | Splunk SPL practice |  |  | Not started | 0 |  |  |
| 38 | `=IF(Dashboard!$B$2="","",Dashboard!$B$2+A39-1)` |  | Wazuh fundamentals |  |  | Not started | 0 |  |  |
| 39 | `=IF(Dashboard!$B$2="","",Dashboard!$B$2+A40-1)` |  | Detection engineering basics |  |  | Not started | 0 |  |  |
| 40 | `=IF(Dashboard!$B$2="","",Dashboard!$B$2+A41-1)` |  | Alert triage methodology |  |  | Not started | 0 |  |  |
| 41 | `=IF(Dashboard!$B$2="","",Dashboard!$B$2+A42-1)` |  | Phishing analysis |  |  | Not started | 0 |  |  |
| 42 | `=IF(Dashboard!$B$2="","",Dashboard!$B$2+A43-1)` |  | Email security |  |  | Not started | 0 |  |  |
| 43 | `=IF(Dashboard!$B$2="","",Dashboard!$B$2+A44-1)` |  | Malware alert triage |  |  | Not started | 0 |  |  |
| 44 | `=IF(Dashboard!$B$2="","",Dashboard!$B$2+A45-1)` |  | Endpoint detection concepts |  |  | Not started | 0 |  |  |
| 45 | `=IF(Dashboard!$B$2="","",Dashboard!$B$2+A46-1)` |  | MITRE ATT&CK fundamentals |  |  | Not started | 0 |  |  |
| 46 | `=IF(Dashboard!$B$2="","",Dashboard!$B$2+A47-1)` |  | Threat intelligence basics |  |  | Not started | 0 |  |  |
| 47 | `=IF(Dashboard!$B$2="","",Dashboard!$B$2+A48-1)` |  | IOC investigation |  |  | Not started | 0 |  |  |
| 48 | `=IF(Dashboard!$B$2="","",Dashboard!$B$2+A49-1)` |  | Brute-force detection |  |  | Not started | 0 |  |  |
| 49 | `=IF(Dashboard!$B$2="","",Dashboard!$B$2+A50-1)` |  | Suspicious PowerShell |  |  | Not started | 0 |  |  |
| 50 | `=IF(Dashboard!$B$2="","",Dashboard!$B$2+A51-1)` |  | Lateral movement indicators |  |  | Not started | 0 |  |  |
| 51 | `=IF(Dashboard!$B$2="","",Dashboard!$B$2+A52-1)` |  | Persistence indicators |  |  | Not started | 0 |  |  |
| 52 | `=IF(Dashboard!$B$2="","",Dashboard!$B$2+A53-1)` |  | AWS security monitoring |  |  | Not started | 0 |  |  |
| 53 | `=IF(Dashboard!$B$2="","",Dashboard!$B$2+A54-1)` |  | SIEM use-case design |  |  | Not started | 0 |  |  |
| 54 | `=IF(Dashboard!$B$2="","",Dashboard!$B$2+A55-1)` |  | False positives and tuning |  |  | Not started | 0 |  |  |
| 55 | `=IF(Dashboard!$B$2="","",Dashboard!$B$2+A56-1)` |  | SOC case documentation |  |  | Not started | 0 |  |  |
| 56 | `=IF(Dashboard!$B$2="","",Dashboard!$B$2+A57-1)` |  | Checkpoint 3: SOC practical |  |  | Not started | 0 |  |  |
| 57 | `=IF(Dashboard!$B$2="","",Dashboard!$B$2+A58-1)` |  | Incident response lifecycle |  |  | Not started | 0 |  |  |
| 58 | `=IF(Dashboard!$B$2="","",Dashboard!$B$2+A59-1)` |  | Severity and communication |  |  | Not started | 0 |  |  |
| 59 | `=IF(Dashboard!$B$2="","",Dashboard!$B$2+A60-1)` |  | Evidence handling |  |  | Not started | 0 |  |  |
| 60 | `=IF(Dashboard!$B$2="","",Dashboard!$B$2+A61-1)` |  | Disk forensics foundations |  |  | Not started | 0 |  |  |
| 61 | `=IF(Dashboard!$B$2="","",Dashboard!$B$2+A62-1)` |  | Autopsy workflow |  |  | Not started | 0 |  |  |
| 62 | `=IF(Dashboard!$B$2="","",Dashboard!$B$2+A63-1)` |  | FTK Imager concepts |  |  | Not started | 0 |  |  |
| 63 | `=IF(Dashboard!$B$2="","",Dashboard!$B$2+A64-1)` |  | Windows forensic artifacts |  |  | Not started | 0 |  |  |
| 64 | `=IF(Dashboard!$B$2="","",Dashboard!$B$2+A65-1)` |  | Browser and user activity |  |  | Not started | 0 |  |  |
| 65 | `=IF(Dashboard!$B$2="","",Dashboard!$B$2+A66-1)` |  | Memory forensics foundations |  |  | Not started | 0 |  |  |
| 66 | `=IF(Dashboard!$B$2="","",Dashboard!$B$2+A67-1)` |  | Volatility practical |  |  | Not started | 0 |  |  |
| 67 | `=IF(Dashboard!$B$2="","",Dashboard!$B$2+A68-1)` |  | Timeline analysis |  |  | Not started | 0 |  |  |
| 68 | `=IF(Dashboard!$B$2="","",Dashboard!$B$2+A69-1)` |  | Ransomware investigation |  |  | Not started | 0 |  |  |
| 69 | `=IF(Dashboard!$B$2="","",Dashboard!$B$2+A70-1)` |  | Threat hunting methodology |  |  | Not started | 0 |  |  |
| 70 | `=IF(Dashboard!$B$2="","",Dashboard!$B$2+A71-1)` |  | Hunt with ATT&CK |  |  | Not started | 0 |  |  |
| 71 | `=IF(Dashboard!$B$2="","",Dashboard!$B$2+A72-1)` |  | DFIR case report |  |  | Not started | 0 |  |  |
| 72 | `=IF(Dashboard!$B$2="","",Dashboard!$B$2+A73-1)` |  | Checkpoint 4: investigation |  |  | Not started | 0 |  |  |
| 73 | `=IF(Dashboard!$B$2="","",Dashboard!$B$2+A74-1)` |  | Cloud shared responsibility |  |  | Not started | 0 |  |  |
| 74 | `=IF(Dashboard!$B$2="","",Dashboard!$B$2+A75-1)` |  | AWS IAM security |  |  | Not started | 0 |  |  |
| 75 | `=IF(Dashboard!$B$2="","",Dashboard!$B$2+A76-1)` |  | AWS network security |  |  | Not started | 0 |  |  |
| 76 | `=IF(Dashboard!$B$2="","",Dashboard!$B$2+A77-1)` |  | AWS logging and detection |  |  | Not started | 0 |  |  |
| 77 | `=IF(Dashboard!$B$2="","",Dashboard!$B$2+A78-1)` |  | Cloud storage security |  |  | Not started | 0 |  |  |
| 78 | `=IF(Dashboard!$B$2="","",Dashboard!$B$2+A79-1)` |  | Compute and workload security |  |  | Not started | 0 |  |  |
| 79 | `=IF(Dashboard!$B$2="","",Dashboard!$B$2+A80-1)` |  | Container security |  |  | Not started | 0 |  |  |
| 80 | `=IF(Dashboard!$B$2="","",Dashboard!$B$2+A81-1)` |  | Docker security |  |  | Not started | 0 |  |  |
| 81 | `=IF(Dashboard!$B$2="","",Dashboard!$B$2+A82-1)` |  | Kubernetes security |  |  | Not started | 0 |  |  |
| 82 | `=IF(Dashboard!$B$2="","",Dashboard!$B$2+A83-1)` |  | Infrastructure as Code security |  |  | Not started | 0 |  |  |
| 83 | `=IF(Dashboard!$B$2="","",Dashboard!$B$2+A84-1)` |  | Cloud incident response |  |  | Not started | 0 |  |  |
| 84 | `=IF(Dashboard!$B$2="","",Dashboard!$B$2+A85-1)` |  | Cloud compliance basics |  |  | Not started | 0 |  |  |
| 85 | `=IF(Dashboard!$B$2="","",Dashboard!$B$2+A86-1)` |  | Cloud security architecture |  |  | Not started | 0 |  |  |
| 86 | `=IF(Dashboard!$B$2="","",Dashboard!$B$2+A87-1)` |  | Checkpoint 5: cloud review |  |  | Not started | 0 |  |  |
| 87 | `=IF(Dashboard!$B$2="","",Dashboard!$B$2+A88-1)` |  | Vulnerability management lifecycle |  |  | Not started | 0 |  |  |
| 88 | `=IF(Dashboard!$B$2="","",Dashboard!$B$2+A89-1)` |  | Scanner results and triage |  |  | Not started | 0 |  |  |
| 89 | `=IF(Dashboard!$B$2="","",Dashboard!$B$2+A90-1)` |  | Patch and remediation management |  |  | Not started | 0 |  |  |
| 90 | `=IF(Dashboard!$B$2="","",Dashboard!$B$2+A91-1)` |  | ISO 27001 overview |  |  | Not started | 0 |  |  |
| 91 | `=IF(Dashboard!$B$2="","",Dashboard!$B$2+A92-1)` |  | Risk assessment |  |  | Not started | 0 |  |  |
| 92 | `=IF(Dashboard!$B$2="","",Dashboard!$B$2+A93-1)` |  | Risk treatment |  |  | Not started | 0 |  |  |
| 93 | `=IF(Dashboard!$B$2="","",Dashboard!$B$2+A94-1)` |  | NIST CSF |  |  | Not started | 0 |  |  |
| 94 | `=IF(Dashboard!$B$2="","",Dashboard!$B$2+A95-1)` |  | Policies and procedures |  |  | Not started | 0 |  |  |
| 95 | `=IF(Dashboard!$B$2="","",Dashboard!$B$2+A96-1)` |  | Access reviews and audits |  |  | Not started | 0 |  |  |
| 96 | `=IF(Dashboard!$B$2="","",Dashboard!$B$2+A97-1)` |  | Third-party/vendor risk |  |  | Not started | 0 |  |  |
| 97 | `=IF(Dashboard!$B$2="","",Dashboard!$B$2+A98-1)` |  | DevSecOps fundamentals |  |  | Not started | 0 |  |  |
| 98 | `=IF(Dashboard!$B$2="","",Dashboard!$B$2+A99-1)` |  | SAST, DAST and dependency scanning |  |  | Not started | 0 |  |  |
| 99 | `=IF(Dashboard!$B$2="","",Dashboard!$B$2+A100-1)` |  | Secrets and supply-chain security |  |  | Not started | 0 |  |  |
| 100 | `=IF(Dashboard!$B$2="","",Dashboard!$B$2+A101-1)` |  | AI security and AI risk basics |  |  | Not started | 0 |  |  |
| 101 | `=IF(Dashboard!$B$2="","",Dashboard!$B$2+A102-1)` |  | Checkpoint 6: risk and controls |  |  | Not started | 0 |  |  |
| 102 | `=IF(Dashboard!$B$2="","",Dashboard!$B$2+A103-1)` |  | Capstone selection and scope |  |  | Not started | 0 |  |  |
| 103 | `=IF(Dashboard!$B$2="","",Dashboard!$B$2+A104-1)` |  | Capstone evidence and data |  |  | Not started | 0 |  |  |
| 104 | `=IF(Dashboard!$B$2="","",Dashboard!$B$2+A105-1)` |  | Capstone investigation / assessment |  |  | Not started | 0 |  |  |
| 105 | `=IF(Dashboard!$B$2="","",Dashboard!$B$2+A106-1)` |  | Capstone detection / controls |  |  | Not started | 0 |  |  |
| 106 | `=IF(Dashboard!$B$2="","",Dashboard!$B$2+A107-1)` |  | Capstone report writing |  |  | Not started | 0 |  |  |
| 107 | `=IF(Dashboard!$B$2="","",Dashboard!$B$2+A108-1)` |  | Capstone quality review |  |  | Not started | 0 |  |  |
| 108 | `=IF(Dashboard!$B$2="","",Dashboard!$B$2+A109-1)` |  | Portfolio: Linux hardening / PCAP / web |  |  | Not started | 0 |  |  |
| 109 | `=IF(Dashboard!$B$2="","",Dashboard!$B$2+A110-1)` |  | Portfolio: Wazuh SOC lab |  |  | Not started | 0 |  |  |
| 110 | `=IF(Dashboard!$B$2="","",Dashboard!$B$2+A111-1)` |  | Portfolio: Splunk detections |  |  | Not started | 0 |  |  |
| 111 | `=IF(Dashboard!$B$2="","",Dashboard!$B$2+A112-1)` |  | Portfolio: phishing / IR case |  |  | Not started | 0 |  |  |
| 112 | `=IF(Dashboard!$B$2="","",Dashboard!$B$2+A113-1)` |  | Portfolio: cloud security review |  |  | Not started | 0 |  |  |
| 113 | `=IF(Dashboard!$B$2="","",Dashboard!$B$2+A114-1)` |  | Portfolio: vulnerability report |  |  | Not started | 0 |  |  |
| 114 | `=IF(Dashboard!$B$2="","",Dashboard!$B$2+A115-1)` |  | Portfolio: DevSecOps / AI risk |  |  | Not started | 0 |  |  |
| 115 | `=IF(Dashboard!$B$2="","",Dashboard!$B$2+A116-1)` |  | Resume and LinkedIn alignment |  |  | Not started | 0 |  |  |
| 116 | `=IF(Dashboard!$B$2="","",Dashboard!$B$2+A117-1)` |  | Interview: SOC and security basics |  |  | Not started | 0 |  |  |
| 117 | `=IF(Dashboard!$B$2="","",Dashboard!$B$2+A118-1)` |  | Interview: DFIR, cloud and GRC |  |  | Not started | 0 |  |  |
| 118 | `=IF(Dashboard!$B$2="","",Dashboard!$B$2+A119-1)` |  | Final mock and 120-day review |  |  | Not started | 0 |  |  |
| 119 | `=IF(Dashboard!$B$2="","",Dashboard!$B$2+A120-1)` |  | Job search execution |  |  | Not started | 0 |  |  |
| 120 | `=IF(Dashboard!$B$2="","",Dashboard!$B$2+A121-1)` |  | Mock interview + follow-up |  |  | Not started | 0 |  |  |

## Weekly Reviews

Allowed values for **Status**: Not started, In progress, Completed  

| Week | Days | Weekly Theme | Assessment / Deliverable | Score (%) | What Went Well | Gaps to Fix | Status | Applications This Week |
|---|---|---|---|---|---|---|---|---|
| 1 | 1–7 | Networking + OS foundations | Explain networking, Linux and Windows basics |  |  |  | Not started | 0 |
| 2 | 8–14 | IAM + web security | Mini web assessment and IAM review |  |  |  | Not started | 0 |
| 3 | 15–21 | SOC workflow + logs | Triage sample alerts and explain log sources |  |  |  | Not started | 0 |
| 4 | 22–28 | PCAP + SIEM basics | PCAP notes and Splunk searches |  |  |  | Not started | 0 |
| 5 | 29–35 | Wazuh + detection | Demonstrate Wazuh alert workflow |  |  |  | Not started | 0 |
| 6 | 36–42 | Phishing + endpoint triage | Complete phishing and endpoint case |  |  |  | Not started | 0 |
| 7 | 43–49 | Threat intel + ATT&CK | IOC enrichment and mapped detection |  |  |  | Not started | 0 |
| 8 | 50–56 | SOC practical checkpoint | End-to-end investigation ticket |  |  |  | Not started | 0 |
| 9 | 57–63 | IR + evidence handling | IR checklist and evidence log |  |  |  | Not started | 0 |
| 10 | 64–70 | Forensics artifacts | Autopsy/Windows artifact case notes |  |  |  | Not started | 0 |
| 11 | 71–77 | Memory + timeline analysis | Volatility exercise and timeline |  |  |  | Not started | 0 |
| 12 | 78–84 | DFIR practical checkpoint | Complete forensic case report |  |  |  | Not started | 0 |
| 13 | 85–91 | AWS + cloud monitoring | Cloud review and response plan |  |  |  | Not started | 0 |
| 14 | 92–98 | Containers + IaC | Docker/Kubernetes/Terraform security review |  |  |  | Not started | 0 |
| 15 | 99–105 | Vulnerability + GRC | Risk register and control mapping |  |  |  | Not started | 0 |
| 16 | 106–112 | DevSecOps + AI risk | Pipeline checklist and AI threat model |  |  |  | Not started | 0 |
| 17 | 113–119 | Capstone + interview readiness | Final report, portfolio and mock interview |  |  |  | Not started | 0 |

## Labs & Resources

Allowed values for **Status**: Not started, In progress, Completed  

| Date | Platform / Tool | Room / Lab / Challenge | Skill Track | URL | Key Finding / Notes | Status | Hours | Evidence URL |
|---|---|---|---|---|---|---|---|---|
|  | TryHackMe | Networking / Linux / Windows / AD / SOC paths | Foundations + guided security | https://tryhackme.com/ |  | Not started | 0 |  |
|  | LetsDefend | SOC alert triage and investigations | SOC workflow and analyst practice | https://letsdefend.io/ |  | Not started | 0 |  |
|  | CyberDefenders | Blue-team investigation challenges | Practical SOC and DFIR cases | https://cyberdefenders.org/ |  | Not started | 0 |  |
|  | PortSwigger Academy | Web application security labs | OWASP and web testing | https://portswigger.net/web-security |  | Not started | 0 |  |
|  | Microsoft Learn | Security, identity and cloud learning | Microsoft security fundamentals | https://learn.microsoft.com/training/ |  | Not started | 0 |  |
|  | HTB Academy | Networking / Linux / AD / security modules | Structured technical learning | https://academy.hackthebox.com/ |  | Not started | 0 |  |
|  | Splunk | Search and detection practice | SPL and SIEM investigations | https://www.splunk.com/en_us/training.html |  | Not started | 0 |  |
|  | Wazuh | SIEM/XDR documentation and lab | Open-source SOC lab | https://documentation.wazuh.com/ |  | Not started | 0 |  |
|  | Wireshark | PCAP and network traffic analysis | Network investigations | https://www.wireshark.org/docs/ |  | Not started | 0 |  |
|  | Autopsy | Digital forensics platform | Disk and artifact analysis | https://www.autopsy.com/ |  | Not started | 0 |  |
|  | Volatility | Memory forensics framework | Memory analysis | https://volatilityfoundation.org/ |  | Not started | 0 |  |
|  | AWS Skill Builder | Cloud security and AWS fundamentals | Cloud security support | https://skillbuilder.aws/ |  | Not started | 0 |  |
|  | MITRE ATT&CK | Tactics and techniques knowledge base | Detection mapping and hunting | https://attack.mitre.org/ |  | Not started | 0 |  |
|  | NIST CSF | Cybersecurity framework | GRC and controls | https://www.nist.gov/cyberframework |  | Not started | 0 |  |
|  | OWASP | Top 10 and application security | Web and API security | https://owasp.org/ |  | Not started | 0 |  |

*Sheet rows 17–151: 135 blank entry rows, each with only Status = `Not started`, Hours = `0`.*

## Projects

Allowed values for **Status**: Not started, In progress, Completed, Blocked  

| Project | Priority | Target Days | Scope / Objective | Required Deliverables | Status | GitHub / Evidence URL | Next Action |
|---|---|---|---|---|---|---|---|
| Linux hardening mini-project | Supporting | 1–30 | Harden a Linux host using secure configuration basics | Before/after checklist, commands, screenshots, README | Not started |  |  |
| PCAP network investigation | High | 31–58 | Analyze a PCAP and identify suspicious network behavior | PCAP notes, filters, timeline, findings | Not started |  |  |
| Vulnerable web app assessment | Supporting | 15–30 | Assess a deliberately vulnerable lab app responsibly | Scope, findings, severity, remediation report | Not started |  |  |
| Wazuh SOC home lab | Primary | 31–58 | Collect endpoint telemetry and investigate alerts | Architecture, setup, alert screenshots, triage notes | Not started |  |  |
| Splunk detection pack | Primary | 31–58 | Create practical searches and detection use cases | SPL queries, use-case descriptions, test data | Not started |  |  |
| Phishing analysis + IR case | Primary | 59–74 | Analyze safe phishing sample and document response | Email analysis, IOC enrichment, timeline, ticket | Not started |  |  |
| AWS cloud security review | Supporting | 75–88 | Review small AWS environment for common security gaps | Architecture, IAM/logging/storage review, remediation | Not started |  |  |
| Vulnerability management report | Supporting | 89–103 | Prioritize sample vulnerabilities and plan remediation | Asset list, CVSS rationale, remediation tracker | Not started |  |  |
| DevSecOps pipeline security | Supporting | 89–103 | Add security checks to a simple CI/CD workflow | Pipeline YAML, scan outputs, remediation notes | Not started |  |  |
| AI system risk assessment | Supporting | 89–103 | Threat-model a small AI-enabled application | Data-flow diagram, risks, controls, risk register | Not started |  |  |

## Job Applications

Allowed values for **Status**: To apply, Applied, Assessment, Interview, Offer, Rejected, No response, Withdrawn  

| Company | Role | Job URL | Location | Date Found | Status | Date Applied | Follow-up Date | Contact | JD Keywords / Requirements | Resume Version | Notes |
|---|---|---|---|---|---|---|---|---|---|---|---|
|  |  |  |  |  | To apply |  |  |  |  |  |  |

*Sheet rows 3–201: 199 blank entry rows, each with only Status = `To apply`.*

## Interview Prep

Allowed values for **Needs Revision?**: Yes, No  

| Date | Category | Question / Scenario | My Answer (brief) | Confidence (1–5) | Needs Revision? | Revision Notes |
|---|---|---|---|---|---|---|
|  | Networking | Explain DNS resolution and what happens after entering a URL. |  |  | No |  |
|  | Networking | Difference between TCP and UDP? Give security examples. |  |  | No |  |
|  | Linux | Where would you investigate failed SSH login attempts? |  |  | No |  |
|  | Windows | What is Event Viewer and which logs would you check first? |  |  | No |  |
|  | IAM / AD | Explain Kerberos at a high level. |  |  | No |  |
|  | SOC | Walk me through your alert triage process. |  |  | No |  |
|  | SOC | How do you distinguish a true positive from a false positive? |  |  | No |  |
|  | SIEM | What is a SIEM and what happens to logs before searching? |  |  | No |  |
|  | Splunk | Explain a search you created and what it detects. |  |  | No |  |
|  | Wazuh | What does an agent do in a Wazuh deployment? |  |  | No |  |
|  | Phishing | How would you investigate a suspicious email? |  |  | No |  |
|  | Threat Intel | What is an IOC? How do you enrich and validate one? |  |  | No |  |
|  | MITRE ATT&CK | How do tactics and techniques help a SOC analyst? |  |  | No |  |
|  | IR | Explain containment versus eradication. |  |  | No |  |
|  | DFIR | What is chain of custody and why does it matter? |  |  | No |  |
|  | Forensics | Name useful Windows forensic artifacts and what they show. |  |  | No |  |
|  | Cloud | Explain AWS shared responsibility. |  |  | No |  |
|  | AWS IAM | Why are roles and least privilege important? |  |  | No |  |
|  | GRC | What is a risk register and how do you prioritize risks? |  |  | No |  |
|  | ISO 27001 | What is an ISMS? |  |  | No |  |
|  | DevSecOps | Where would you add security checks in a CI/CD pipeline? |  |  | No |  |
|  | AI Security | What risks would you consider when threat-modeling an AI app? |  |  | No |  |
|  | Behavioral | Tell me about a project you completed and a problem you solved. |  |  | No |  |
|  | Behavioral | How do you approach a technical topic you do not know? |  |  | No |  |

*Sheet rows 26–101: 76 blank entry rows, each with only Needs Revision? = `No`.*

## Skills Matrix

| Skill Area | Skill / Tool | Target Level (1–5) | Current Level (1–5) | Evidence / Lab | Gap / Next Step | Last Reviewed |
|---|---|---|---|---|---|---|
| Networking | TCP/IP, DNS, DHCP, subnetting | 4 |  |  |  |  |
| Operating Systems | Linux administration and logs | 4 |  |  |  |  |
| Operating Systems | Windows Event Logs and fundamentals | 4 |  |  |  |  |
| Identity | Active Directory, IAM, Kerberos | 3 |  |  |  |  |
| Web Security | OWASP Top 10, API security | 3 |  |  |  |  |
| SOC | Alert triage and incident ticketing | 4 |  |  |  |  |
| SIEM | Splunk SPL | 3 |  |  |  |  |
| SIEM | Wazuh deployment and alert investigation | 3 |  |  |  |  |
| Network Analysis | Wireshark and PCAP analysis | 4 |  |  |  |  |
| Threat Intelligence | IOC enrichment and ATT&CK mapping | 3 |  |  |  |  |
| Incident Response | IR lifecycle and escalation | 3 |  |  |  |  |
| DFIR | Autopsy, Windows artifacts, Volatility | 3 |  |  |  |  |
| Cloud | AWS IAM, VPC, S3, EC2 security | 3 |  |  |  |  |
| Cloud Monitoring | CloudTrail, GuardDuty, Security Hub | 3 |  |  |  |  |
| Containers | Docker and Kubernetes security | 3 |  |  |  |  |
| Vulnerability Management | Scanning, CVSS, remediation | 3 |  |  |  |  |
| GRC | ISO 27001, NIST CSF, risk register | 3 |  |  |  |  |
| DevSecOps | CI/CD security checks, secrets, SBOM | 3 |  |  |  |  |
| AI Security | AI threat modeling and risk controls | 2 |  |  |  |  |
| Communication | Incident reports and technical explanations | 4 |  |  |  |  |
