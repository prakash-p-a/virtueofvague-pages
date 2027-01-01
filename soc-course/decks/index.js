const INDEX = [
 {
  "id": "01-what-a-soc-does",
  "part": 1,
  "title": "What a SOC does",
  "minutes": 20,
  "goal": "You can follow one alert from log to closure and say who does what, and why.",
  "count": 18
 },
 {
  "id": "02-networking-for-analysts",
  "part": 1,
  "title": "Networking for analysts",
  "minutes": 25,
  "goal": "You can read a firewall, DNS or proxy log line and say what really happened on the network.",
  "count": 18
 },
 {
  "id": "03-windows-and-linux",
  "part": 1,
  "title": "Windows and Linux for analysts",
  "minutes": 25,
  "goal": "You can read a process tree, the key Windows event IDs and a Linux auth log, and spot what does not belong.",
  "count": 18
 },
 {
  "id": "04-identity-and-email",
  "part": 1,
  "title": "Identity and email",
  "minutes": 25,
  "goal": "You can read a sign-in log and an email header, and say what a \"pass\" does and does not prove.",
  "count": 18
 },
 {
  "id": "05-how-attacks-work",
  "part": 1,
  "title": "How attacks work, and how to map them",
  "minutes": 25,
  "goal": "You can tell an intrusion as a story, name the log each step leaves, and map an alert to ATT&amp;CK without guessing.",
  "count": 17
 },
 {
  "id": "06-logs-and-siem",
  "part": 2,
  "title": "Logs and the SIEM",
  "minutes": 22,
  "goal": "You can follow one log from the machine that wrote it to the alert on your screen, and name the places where it can get lost.",
  "count": 18
 },
 {
  "id": "07-splunk-spl",
  "part": 2,
  "title": "Splunk SPL from zero",
  "minutes": 25,
  "goal": "You can write an SPL search step by step, explain each pipe, and turn it into an alert that finds a password spray.",
  "count": 18
 },
 {
  "id": "08-kql-and-edr",
  "part": 2,
  "title": "KQL and EDR",
  "minutes": 25,
  "goal": "You can read and write basic KQL, follow a process tree, and explain what EDR cannot see and what each response action can break.",
  "count": 17
 },
 {
  "id": "09-triage-method",
  "part": 2,
  "title": "A triage method you can repeat",
  "minutes": 25,
  "goal": "You can take any alert through the same six steps and write a conclusion that another analyst can check.",
  "count": 17
 },
 {
  "id": "10-incident-response",
  "part": 2,
  "title": "Incident response",
  "minutes": 25,
  "goal": "You can run the first 30 minutes of an incident, protect the evidence, count the damage correctly and report on time in India.",
  "count": 18
 },
 {
  "id": "11-thinking-in-detections",
  "part": 3,
  "title": "Thinking in detections",
  "minutes": 24,
  "goal": "You can turn a threat into a testable idea, count how good a rule is, and write a one-page document for it.",
  "count": 18
 },
 {
  "id": "12-sigma-rules",
  "part": 3,
  "title": "Sigma rules from zero",
  "minutes": 25,
  "goal": "You can read and write a Sigma rule, check it, run it on sample logs, and turn it into Splunk and CrowdStrike searches.",
  "count": 18
 },
 {
  "id": "13-testing-and-tuning",
  "part": 3,
  "title": "Testing and tuning rules",
  "minutes": 25,
  "goal": "You can prove a rule works, prove the test itself works, and cut noise without opening a hole.",
  "count": 18
 },
 {
  "id": "14-aws-and-iam",
  "part": 3,
  "title": "AWS and IAM from zero",
  "minutes": 25,
  "goal": "You can say who did something in AWS, what kind of key they used, and why the request was allowed or denied.",
  "count": 18
 },
 {
  "id": "15-cloudtrail-attacks",
  "part": 3,
  "title": "CloudTrail and the attacks inside it",
  "minutes": 25,
  "goal": "You can read a CloudTrail event line by line, recognise five attacks, and write two detections.",
  "count": 18
 },
 {
  "id": "16-git-from-zero",
  "part": 4,
  "title": "Git from zero",
  "minutes": 25,
  "goal": "You can commit, branch and undo, and say what each command did.",
  "count": 18
 },
 {
  "id": "17-pull-requests-and-conflicts",
  "part": 4,
  "title": "Pull requests and merge conflicts",
  "minutes": 25,
  "goal": "You can take a rule change from branch to merge, review one, and fix a conflict calmly.",
  "count": 17
 },
 {
  "id": "18-ci-cd-and-detection-as-code",
  "part": 4,
  "title": "CI/CD and detection-as-code",
  "minutes": 25,
  "goal": "You can read a pipeline file, explain a red build, and describe how a rule goes from Git to the SIEM.",
  "count": 18
 },
 {
  "id": "19-python-for-logs",
  "part": 4,
  "title": "Python for logs, from zero",
  "minutes": 30,
  "goal": "You can read a log file in Python, count things, handle broken lines, and find failed-then-successful logins.",
  "count": 18
 },
 {
  "id": "20-python-automation",
  "part": 4,
  "title": "Python automation and SOAR",
  "minutes": 30,
  "goal": "You can call an API safely, test your code, and decide which automatic steps need a human.",
  "count": 18
 },
 {
  "id": "21-llms-and-agents",
  "part": 5,
  "title": "What an AI model and an agent really do",
  "minutes": 24,
  "goal": "You can explain tokens, context, retrieval, tools, agents and MCP using one SOC alert.",
  "count": 18
 },
 {
  "id": "22-how-ai-triage-fails",
  "part": 5,
  "title": "Nine ways an AI gets the verdict wrong",
  "minutes": 25,
  "goal": "You can read a confident AI verdict and find the hole in it.",
  "count": 17
 },
 {
  "id": "23-testing-ai-verdicts",
  "part": 5,
  "title": "How to test an AI analyst",
  "minutes": 25,
  "goal": "You can build a small test set, score an AI's verdicts, and report the result honestly.",
  "count": 18
 },
 {
  "id": "24-detection-design-interview",
  "part": 5,
  "title": "The \"how would you detect this?\" interview",
  "minutes": 25,
  "goal": "You can answer a detection design question in a clear order, out loud, without panic.",
  "count": 18
 },
 {
  "id": "25-interviews-and-the-move",
  "part": 5,
  "title": "Honest stories, good questions and the weekly loop",
  "minutes": 25,
  "goal": "You can tell true stories about your work, judge a job ad and an offer, and keep studying without burning out.",
  "count": 18
 }
];
const OWN = {};
