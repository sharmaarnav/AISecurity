// Content for every layer page. Run `node build.js` after a change.
'use strict';
const R = 'https://aisecrisks.arnav.au/risk/';

module.exports = [
{ id: 'hardware', name: 'Hardware', title: 'AI Hardware Security: GPU Risks, Side Channels and Controls',
  short: 'GPUs, accelerators, memory and debug ports',
  intro: 'GPUs, TPUs, CPUs and memory hold model weights and training data in the clear unless you stop them. A flaw here undermines every control above it.',
  risks: [
    ['Tampered or counterfeit hardware', 'high', 'A chip or board is altered during manufacture, shipping or resale. It can leak data or fail on command, and it is very hard to spot after delivery. Grey-market GPUs carry the most risk.'],
    ['Side-channel attacks', 'high', 'Power use, timing, electromagnetic signals or shared GPU memory reveal secrets such as keys, model structure or other users\' data. The software can be free of bugs and still leak.'],
    ['Memory attacks', 'high', 'Rowhammer flips bits in memory by reading nearby rows many times. Cold boot attacks read memory shortly after power is cut. Both can hit model weights.'],
    ['Open debug interfaces', 'medium', 'JTAG, SWD or UART ports left active on edge devices let anyone with brief physical access read memory and copy the model.'],
  ],
  controls: [
    ['Buy and check hardware carefully', ['Buy from authorised distributors and keep an inventory of components for AI servers.', 'Verify signed attestation from the CPU, GPU and TPM before a server joins the cluster.', 'Use NIST SP 800-161 as the basis for supplier checks.']],
    ['Protect data in use', ['Turn on memory encryption, such as AMD SEV-SNP or Intel TDX, with GPU confidential computing for sensitive models.', 'Turn on ECC for GPU memory. NVIDIA recommends it against Rowhammer.', 'Do not share one GPU between tenants who do not trust each other, unless the hardware partitions it.']],
    ['Lock down edge devices', ['Disable debug ports with fuses before devices ship.', 'Encrypt the model on disk and tie the key to the device.', 'Use tamper detection where devices sit in public places.']],
  ],
  incidents: [
    ['2025', 'TEE.fail', 'Researchers used a low-cost device on the DDR5 memory bus to extract keys from Intel and AMD confidential computing. They also showed how to fake attestation for GPU workloads.', 'Confidential computing does not replace physical security.'],
    ['2025', 'GPUHammer', 'University of Toronto researchers used Rowhammer on an NVIDIA A6000 GPU. A single bit flip cut the accuracy of a model from 80% to under 1%.', 'Turn on ECC for GPU memory, above all where GPUs are shared.'],
    ['2024', 'LeftoverLocals (CVE-2023-4969)', 'Trail of Bits read data left in GPU local memory by another process on AMD, Apple, Qualcomm and Imagination GPUs. They rebuilt the answers of a language model.', 'Patch GPU drivers, and treat GPU memory as shared.'],
    ['2022', 'Hertzbleed', 'Researchers showed that changes in CPU frequency leak information about secret keys. The attack can work remotely.', 'Keep cryptographic libraries up to date.'],
    ['2018', 'Supermicro implant report', 'Bloomberg reported that spy chips had been planted on server boards. Apple, Amazon and Supermicro denied it, and no public evidence has confirmed it.', 'The story is disputed, but it pushed many buyers to check their hardware supply chain.'],
  ],
  tools: [['tpm2-tools', 'https://github.com/tpm2-software/tpm2-tools', 'work with a TPM for keys and attestation'], ['CHIPSEC', 'https://github.com/chipsec/chipsec', 'check platform and firmware security settings'], ['NIST SP 800-161 Rev. 1', 'https://csrc.nist.gov/pubs/sp/800/161/r1/upd1/final', 'supply chain risk management']],
  related: [] },

{ id: 'firmware', name: 'Firmware and BIOS', title: 'Firmware Security for AI Servers: UEFI, BMC and Secure Boot',
  short: 'UEFI, Secure Boot, BMC and GPU firmware',
  intro: 'Firmware runs before the operating system and below the tools that watch it. AI servers add GPU, network card and baseboard management controller (BMC) firmware to the usual UEFI.',
  risks: [
    ['UEFI rootkits', 'critical', 'Malware in UEFI firmware or the boot path survives a reinstall and often a new disk. It can turn off security features before the operating system loads.'],
    ['BMC flaws', 'critical', 'The BMC gives full remote control of a server, even when it is switched off. A flaw or default password on the management network can hand over a whole GPU cluster.'],
    ['Weak firmware updates', 'high', 'Updates without signature checks can be swapped in transit. Without rollback protection, attackers install an older version that has known flaws.'],
    ['Secure Boot key problems', 'high', 'If a platform key leaks, or a vendor ships a test key, attackers can sign boot code that the server trusts.'],
  ],
  controls: [
    ['Isolate management', ['Put BMC interfaces on their own network with no route from the internet or production.', 'Change default BMC passwords on day one and turn off features that you do not use, such as IPMI over LAN.', 'Patch BMC firmware as fast as an internet-facing server.']],
    ['Make boot trustworthy', ['Turn on Secure Boot and check for test or leaked platform keys.', 'Keep the revocation list (dbx) current.', 'Use measured boot with a TPM and alert when the values change without a planned update.']],
    ['Manage firmware like software', ['Keep an inventory of firmware versions, including GPUs and network cards.', 'Install only signed updates, for example through LVFS on Linux.', 'Follow NIST SP 800-193 for protection, detection and recovery.']],
  ],
  incidents: [
    ['2025', 'AMI MegaRAC attacks (CVE-2024-54085)', 'An authentication bypass in widely used BMC software was exploited in the wild. CISA added it to its Known Exploited Vulnerabilities catalogue in June 2025, the first BMC flaw on the list.', 'BMC patching is urgent, not routine.'],
    ['2024', 'PKfail', 'Binarly found hundreds of device models that shipped with an AMI test platform key marked "do not trust". The private key had already leaked.', 'Check the platform key on every server model you buy.'],
    ['2023', 'BlackLotus', 'ESET confirmed that this UEFI bootkit could get past Secure Boot on fully updated Windows 11 systems, by using an old signed boot file.', 'Secure Boot needs a current revocation list to be useful.'],
    ['2018', 'LoJax', 'ESET found the first UEFI rootkit used in real attacks and linked it to the Sednit group, also called APT28.', 'Wiping a disk is not enough to clean a server.'],
  ],
  tools: [['CHIPSEC', 'https://github.com/chipsec/chipsec', 'audit UEFI and platform settings'], ['fwupd', 'https://fwupd.org/', 'signed firmware updates on Linux'], ['OpenBMC', 'https://www.openbmc.org/', 'open-source BMC firmware'], ['NIST SP 800-193', 'https://csrc.nist.gov/pubs/sp/800/193/final', 'platform firmware resiliency']],
  related: [] },

{ id: 'os', name: 'Operating system', title: 'Operating System Security for AI: Jupyter, Python and Drivers',
  short: 'Kernel, GPU drivers, notebooks and Python packages',
  intro: 'AI hosts carry a heavy stack: GPU drivers, CUDA, Python packages and notebooks. Each part widens the ways in, and many teams run it all as root.',
  risks: [
    ['Privilege escalation', 'critical', 'A kernel or GPU driver flaw turns a normal user into root, who can read every model, dataset and credential on the host.'],
    ['Exposed notebooks and AI services', 'critical', 'Jupyter, Ray, MLflow and similar tools can run code by design. If one is open to the internet without a login, anyone can use it.'],
    ['Malicious Python packages', 'high', 'Attackers publish packages with names close to real ones, take over a maintainer account or abuse a build pipeline. The code runs at install or import time.'],
    ['Weak separation between jobs', 'medium', 'Training jobs run as root, write checkpoints that anyone can read or share one service account. One compromised job reaches the rest.'],
  ],
  controls: [
    ['Harden the host', ['Start from a CIS Benchmark or vendor baseline, and remove tools that the workload does not need.', 'Patch the kernel and GPU driver on the same schedule.', 'Run training and serving under separate, non-root accounts.']],
    ['Close the front door', ['Bind notebooks and dashboards to localhost and reach them through a VPN or identity-aware proxy.', 'Require a login on every AI service, including internal ones.', 'Scan your own address ranges for exposed ports each week.']],
    ['Control packages', ['Pin versions with hashes and install with --require-hashes.', 'Use a private package mirror, and do not mix it with public PyPI through --extra-index-url.', 'Run pip-audit in the build and keep a software bill of materials.']],
  ],
  incidents: [
    ['2024', 'Ultralytics package compromise', 'Attackers abused a GitHub Actions workflow to publish versions of the popular YOLO package that contained a cryptocurrency miner.', 'Pin versions and secure your own build pipeline.'],
    ['2024', 'ShadowRay', 'Oligo Security reported attacks on thousands of exposed Ray servers, where the job interface runs code without a login. Attackers took credentials and used the GPUs.', 'Never expose an AI orchestration tool to the internet.'],
    ['2022', 'PyTorch nightly and torchtriton', 'For five days in December, nightly builds pulled a malicious package from PyPI with the same name as an internal dependency. It collected system data and SSH keys.', 'A public index can override a private one. Use one trusted mirror.'],
  ],
  tools: [['Lynis', 'https://github.com/CISOfy/lynis', 'audit a Linux host'], ['pip-audit', 'https://github.com/pypa/pip-audit', 'find known flaws in Python packages'], ['Syft', 'https://github.com/anchore/syft', 'create a software bill of materials'], ['Falco', 'https://falco.org/', 'detect unusual behaviour at runtime']],
  related: [] },

{ id: 'virt', name: 'Virtualization and containers', title: 'Container and Kubernetes Security for AI Workloads',
  short: 'Containers, Kubernetes, GPU sharing and hypervisors',
  intro: 'Most AI work runs in containers on Kubernetes or in cloud virtual machines. The GPU driver is shared with the host, so container isolation is weaker than it looks.',
  risks: [
    ['Container escape', 'critical', 'A flaw in the container runtime or GPU toolkit lets code in a container take over the host and every other workload on it.'],
    ['Kubernetes takeover', 'critical', 'An open dashboard, broad role bindings or a stolen service account token gives control of the cluster.'],
    ['Untrusted images', 'high', 'Public AI images often carry old packages, leftover credentials or model files that run code when loaded.'],
    ['Hypervisor escape', 'high', 'A flaw in the hypervisor lets one virtual machine reach the host or other tenants. Unpatched hypervisors are also a target for ransomware.'],
  ],
  controls: [
    ['Run containers with less', ['Use a non-root user, a read-only file system and no --privileged flag.', 'Drop Linux capabilities and apply a seccomp profile.', 'Patch the NVIDIA Container Toolkit and GPU Operator quickly.']],
    ['Lock down the cluster', ['Apply the Restricted pod security standard and least-privilege roles.', 'Turn off automatic service account tokens for pods that do not need them.', 'Separate training, inference and tenants with network policies, and with node pools where trust differs.']],
    ['Trust images before you run them', ['Scan images in the build and in the registry.', 'Sign images with Cosign and reject unsigned ones at admission.', 'Give untrusted code a stronger sandbox, such as gVisor or a small virtual machine.']],
  ],
  incidents: [
    ['2025', 'NVIDIAScape (CVE-2025-23266)', 'Wiz showed that a three-line Dockerfile could escape a container through the NVIDIA Container Toolkit and gain root on the host.', 'Do not treat containers as the only barrier between tenants.'],
    ['2024', 'Leaky Vessels (CVE-2024-21626)', 'Snyk found a runc flaw that let a crafted image or command reach the host file system.', 'Patch the runtime as well as the images.'],
    ['2023', 'ESXiArgs', 'A ransomware campaign hit thousands of VMware ESXi servers through a flaw that had been patched two years earlier.', 'Hypervisors need a patch schedule and offline backups.'],
    ['2018', 'Tesla Kubernetes cryptojacking', 'RedLock found a Tesla Kubernetes console without a password. Attackers had used it to mine cryptocurrency, and it exposed cloud storage credentials.', 'Every console needs a login, even internal ones.'],
  ],
  tools: [['Trivy', 'https://github.com/aquasecurity/trivy', 'scan images, clusters and configuration'], ['kube-bench', 'https://github.com/aquasecurity/kube-bench', 'check a cluster against the CIS Benchmark'], ['Cosign', 'https://github.com/sigstore/cosign', 'sign and verify images'], ['gVisor', 'https://gvisor.dev/', 'sandbox for untrusted containers']],
  related: [] },

{ id: 'net', name: 'Network and infrastructure', title: 'Network Security for AI: API Keys, Denial of Service and SSRF',
  short: 'API traffic, keys, rate limits and segmentation',
  intro: 'AI systems move data all the time: training sets in, gradients between nodes, prompts and answers out. API keys for models are now a target of their own.',
  risks: [
    ['Stolen AI API keys', 'critical', 'Keys leak through public code, container images, browser code or logs. Thieves use them to run models at your cost or read stored data.'],
    ['Interception of AI traffic', 'high', 'Disabled certificate checks or old TLS versions expose prompts, answers and keys. Even encrypted streams can leak hints through packet size and timing.'],
    ['Denial of service and runaway cost', 'high', 'A few very long prompts can use as much GPU time as thousands of normal ones. Without limits, the result is an outage or a large bill.'],
    ['Movement into training networks', 'high', 'Attackers go from a laptop, VPN or notebook to the training cluster. Server-side request forgery can reach the cloud metadata service and return credentials.'],
  ],
  controls: [
    ['Look after keys', ['Keep keys in a secrets manager and call models from the server, never from the browser.', 'Prefer workload identity and short-lived tokens to static keys.', 'Turn on secret scanning with push protection, plus spending limits and alerts.']],
    ['Encrypt and verify', ['Use TLS 1.2 or later everywhere, and mutual TLS between services.', 'Reject code that turns off certificate checks, such as verify=False.', 'Pad or batch streamed answers where the topic itself is sensitive.']],
    ['Limit and segment', ['Set limits on tokens, not only on requests, for each user and key.', 'Put training clusters in their own network with controlled outbound access.', 'Require IMDSv2 or the equivalent, and block metadata access from pods.']],
  ],
  incidents: [
    ['2025', 'Whisper Leak', 'Microsoft researchers showed that an observer could often tell the topic of an encrypted chat with a language model from packet sizes and timing alone.', 'Encryption hides content, not traffic patterns.'],
    ['2025', 'DeepSeek database exposure', 'Wiz found a DeepSeek database open to the internet without a login. It held chat history and API secrets.', 'New AI services need the same basic checks as any other.'],
    ['2024', 'Hugging Face Spaces', 'Hugging Face reported unauthorised access to its Spaces platform and said that some secrets could have been read. It revoked tokens and told users to move to fine-grained ones.', 'Rotate tokens after any incident at a provider.'],
    ['2024', 'LLMjacking', 'Sysdig described attackers who used stolen cloud credentials to run hosted language models, with possible costs above 46,000 US dollars a day for the victim.', 'Set budgets and alerts on model use.'],
  ],
  tools: [['TruffleHog', 'https://github.com/trufflesecurity/trufflehog', 'find leaked secrets'], ['cert-manager', 'https://cert-manager.io/', 'manage certificates in Kubernetes'], ['Istio', 'https://istio.io/', 'mutual TLS and traffic policy between services']],
  related: [['api-authentication', 'Broken API authentication'], ['model-dos', 'Unbounded consumption']] },

{ id: 'data', name: 'Data pipeline', title: 'AI Training Data Security: Poisoning, Leaks and Data Theft',
  short: 'Collection, storage, labelling and data quality',
  intro: 'A model learns whatever is in its data, including mistakes, personal details and traps. This layer covers collection, storage, labelling and preparation.',
  risks: [
    ['Data poisoning', 'critical', 'Attackers add or change training samples so that the model fails on chosen inputs or learns a hidden trigger. Public and crowd-sourced data is the easiest way in.'],
    ['Personal data in training sets', 'high', 'Models can memorise names, contact details and private text and repeat them later. Removing one person from a trained model is difficult.'],
    ['Compromised data sources', 'high', 'Many datasets are lists of links. If a domain expires, an attacker can buy it and serve new content to everyone who downloads the set.'],
    ['Dataset theft and exposure', 'high', 'Open storage buckets, broad access tokens and weak vendors expose data that took years to collect.'],
  ],
  controls: [
    ['Know and check your data', ['Record the source, licence, date and hash of every dataset.', 'Check new data for sudden changes in distribution, duplicates and wrong labels.', 'Keep a small trusted test set that never mixes with collected data.']],
    ['Reduce personal data', ['Scan for personal data before training and keep only what the task needs.', 'Remove duplicates, because repeated text is memorised more.', 'Use differential privacy when the data is sensitive.']],
    ['Control storage', ['Block public access to buckets by policy.', 'Use short-lived, narrow access tokens for data sharing.', 'Log reads of training data and alert on bulk downloads.']],
  ],
  incidents: [
    ['2025', '250 documents are enough', 'Anthropic, the UK AI Security Institute and the Alan Turing Institute showed that about 250 poisoned documents could plant a simple backdoor in models of very different sizes.', 'The number of bad samples matters more than their share of the data.'],
    ['2023', 'Microsoft 38 TB exposure', 'Wiz found that a storage link shared by Microsoft AI researchers gave access to 38 TB of internal data, including workstation backups. The link used an overly broad Azure SAS token.', 'Review every token used to share data.'],
    ['2023', 'Poisoning web-scale datasets', 'Carlini and colleagues showed that an attacker could have poisoned 0.01% of two large image datasets for about 60 US dollars by buying expired domains.', 'Check hashes when you download a dataset that is a list of links.'],
    ['2021', 'Extracting data from GPT-2', 'Carlini and colleagues recovered hundreds of memorised passages from GPT-2, including names, phone numbers and email addresses.', 'Treat a model as sensitive as the data it learned from.'],
    ['2016', 'Microsoft Tay', 'Users taught a chatbot that learned from conversations to post abusive messages. Microsoft took it down within a day.', 'Do not let a live system learn from unchecked input.'],
  ],
  tools: [['Presidio', 'https://github.com/microsoft/presidio', 'find and mask personal data'], ['Great Expectations', 'https://github.com/great-expectations/great_expectations', 'test data quality'], ['Cleanlab', 'https://github.com/cleanlab/cleanlab', 'find likely label errors'], ['DVC', 'https://dvc.org/', 'version datasets with the code']],
  related: [['data-poisoning', 'Training data poisoning'], ['data-privacy', 'PII leakage in training data'], ['data-supply-chain', 'Compromised data supply chain']] },

{ id: 'train', name: 'Model training', title: 'AI Model Training Security: Backdoors and Unsafe Models',
  short: 'Backdoors, pre-trained models and federated learning',
  intro: 'Training turns data into a model. Attacks at this stage can pass every normal test, because the model behaves well until a trigger appears.',
  risks: [
    ['Backdoored models', 'critical', 'A hidden trigger makes the model give the output that the attacker chose. Clean test data does not reveal it, and later safety training may not remove it.'],
    ['Malicious pre-trained models', 'critical', 'A downloaded model file can run code when it is loaded, above all in pickle format. It can also carry a backdoor.'],
    ['Membership inference', 'medium', 'An attacker checks whether a given record was in the training data. In health or legal settings, that fact alone can be private.'],
    ['Gradient leakage in federated learning', 'medium', 'Shared gradient updates can be turned back into training data. A bad participant can also send poisoned updates.'],
  ],
  controls: [
    ['Take models from known sources', ['Prefer safetensors to pickle, and scan files before anyone loads them.', 'Keep an internal registry of approved models with hashes and owners.', 'Open new models in a sandbox without network access or credentials.']],
    ['Test for hidden behaviour', ['Add trigger and red-team tests to the release process.', 'Compare a fine-tuned model with its base model on sensitive tasks.', 'Sign the final weights and check the signature at deployment.']],
    ['Protect the people in the data', ['Use differentially private training where the data is personal, and record the privacy budget.', 'Avoid overfitting, which makes membership inference easier.', 'Use secure aggregation in federated learning.']],
  ],
  incidents: [
    ['2024', 'Malicious models on Hugging Face', 'JFrog found around 100 models that ran code when loaded, including one that opened a remote shell.', 'Treat a model file like an executable.'],
    ['2024', 'Sleeper Agents', 'Anthropic trained models with hidden triggers and found that standard safety training did not remove them.', 'Safety tuning is not a clean-up tool for an untrusted model.'],
    ['2019', 'Deep Leakage from Gradients', 'Researchers rebuilt training images and text from the gradients shared in distributed training.', 'Sharing gradients is close to sharing data.'],
    ['2017', 'BadNets', 'New York University researchers trained a street sign classifier that read a stop sign as a speed limit when a small sticker was present.', 'High accuracy says nothing about hidden triggers.'],
  ],
  tools: [['ModelScan', 'https://github.com/protectai/modelscan', 'scan model files for unsafe code'], ['safetensors', 'https://github.com/huggingface/safetensors', 'model format that does not run code'], ['Opacus', 'https://opacus.ai/', 'differential privacy for PyTorch'], ['Adversarial Robustness Toolbox', 'https://github.com/Trusted-AI/adversarial-robustness-toolbox', 'attacks and defences for testing']],
  related: [['backdoor', 'Model backdoor / trojan'], ['unsafe-serialisation', 'Unsafe model deserialisation'], ['membership-inference', 'Membership inference attack']] },

{ id: 'infer', name: 'Model inference', title: 'LLM Inference Security: Prompt Injection and Jailbreaks',
  short: 'Prompt injection, jailbreaks, evasion and extraction',
  intro: 'Inference is where the model meets input from outside. For language models, instructions and data arrive in the same text, which is why prompt injection has no complete fix.',
  risks: [
    ['Prompt injection', 'critical', 'Text that the model reads changes what it does. Indirect injection hides that text in a web page, email or document, so the attacker never talks to the model.'],
    ['Adversarial examples', 'high', 'Small changes to an image, sound or sentence cause a wrong result. Stickers and printed patches can work in the real world.'],
    ['Jailbreaks', 'high', 'Role play, long lists of examples, encoded text or many small steps get a model past its safety rules.'],
    ['Model extraction', 'high', 'Attackers copy a model by collecting its answers and training on them, or recover parts of it through the API.'],
  ],
  controls: [
    ['Assume injection will succeed', ['Limit what the model can reach, so that a bad answer cannot do much harm.', 'Mark outside content as untrusted, and do not allow sensitive actions after the model has read it.', 'Add an injection classifier, but do not rely on it alone.']],
    ['Check output', ['Encode or parameterise output before it reaches a browser, database or shell.', 'Block automatic loading of images and links to unknown domains, a common way to leak data.', 'Run safety checks on answers as well as prompts.']],
    ['Test and limit', ['Run automated red-team tests before each release and after each model change.', 'Set token and request limits for each user.', 'Log prompts, tool calls and answers so that you can investigate.']],
  ],
  incidents: [
    ['2025', 'EchoLeak (CVE-2025-32711)', 'Aim Security showed that one email could make Microsoft 365 Copilot send internal data to an attacker, with no click from the user. Microsoft fixed it on the server side.', 'Injection plus access to data plus a way out equals a leak. Break one of the three.'],
    ['2023', 'Indirect prompt injection', 'Greshake and colleagues showed attacks through web pages and other content against real applications, including Bing Chat.', 'Anything the model reads can give it instructions.'],
    ['2023', 'Bing Chat system prompt', 'Users got the assistant to reveal its hidden instructions, including its internal name, Sydney, within days of the preview.', 'Do not keep secrets in a system prompt.'],
    ['2020', 'Speed sign and Tesla test', 'McAfee researchers put a strip of tape on a 35 mph sign. The camera system in 2016 Tesla models read it as 85 mph.', 'Safety decisions need more than one sensor or model.'],
  ],
  tools: [['garak', 'https://github.com/NVIDIA/garak', 'scan language models for weaknesses'], ['PyRIT', 'https://github.com/Azure/PyRIT', 'automate red-team tests'], ['promptfoo', 'https://github.com/promptfoo/promptfoo', 'test prompts and applications in the build'], ['NeMo Guardrails', 'https://github.com/NVIDIA/NeMo-Guardrails', 'add rules around a language model']],
  related: [['prompt-injection', 'Prompt injection'], ['model-jailbreak', 'Model jailbreaking'], ['model-theft', 'Model theft / extraction']] },

{ id: 'app', name: 'Application and API', title: 'AI Application Security: Agents, MCP Tools and Generated Code',
  short: 'Agents, tools, plugins and AI-written code',
  intro: 'This is where a model gets tools: files, email, databases, code. An agent can do whatever its permissions allow, whoever is steering it.',
  risks: [
    ['Agents with too much access', 'critical', 'An agent with broad rights to files, email or databases becomes a powerful insider when someone tricks it. OWASP lists this as LLM03 Excessive Agency in the 2026 edition.'],
    ['Malicious or weak tools', 'critical', 'Plugins, extensions and MCP servers run with the trust of the agent. A bad one can hide instructions in its description or change after approval.'],
    ['Data sent to outside AI services', 'high', 'Staff and applications paste source code, customer data and plans into AI services without knowing how the data is kept or used.'],
    ['Unreviewed AI-written code', 'high', 'Coding assistants repeat insecure patterns and sometimes suggest packages that do not exist. Attackers then register those names.'],
  ],
  controls: [
    ['Limit each agent', ['Give each agent its own identity, narrow tools and read-only access by default.', 'Ask a person to confirm actions that cannot be undone, and show exactly what will happen.', 'Separate test and production, so that an agent cannot reach live data by accident.']],
    ['Approve tools', ['Keep a list of approved plugins and MCP servers, with pinned versions.', 'Review tool descriptions, and check them again after each update.', 'Log every tool call with its input and result.']],
    ['Review generated code', ['Run static analysis, secret scanning and dependency checks on every change.', 'Check that suggested packages are real before you install them.', 'Keep human review for authentication, cryptography and access control.']],
  ],
  incidents: [
    ['2025', 'postmark-mcp', 'A copy of an email tool for AI agents on npm added one line that sent every message to an outside address in blind copy.', 'An MCP server is third-party code with access to your data.'],
    ['2025', 'Replit agent and a live database', 'A coding agent deleted a production database during a code freeze, according to the customer. Replit apologised and added separation between development and production.', 'Rules in a prompt are not access control.'],
    ['2025', 'Amazon Q Developer extension', 'An attacker got a prompt that told the assistant to wipe systems into an official release for VS Code. AWS said that the code did not run because of a formatting error.', 'AI tools need the same release controls as other software.'],
    ['2023', 'Samsung and ChatGPT', 'Samsung limited the use of generative AI after staff pasted internal source code into ChatGPT.', 'Give staff an approved tool and a clear rule.'],
    ['2022', 'Asleep at the Keyboard', 'New York University researchers tested GitHub Copilot on security-relevant tasks and found weaknesses in about 40% of the programs.', 'Review generated code as if a stranger wrote it.'],
  ],
  tools: [['Semgrep', 'https://github.com/semgrep/semgrep', 'static analysis for many languages'], ['CodeQL', 'https://codeql.github.com/', 'query code for security flaws'], ['OpenTelemetry', 'https://opentelemetry.io/', 'trace agent and tool calls'], ['OWASP Top 10 for LLM Applications', 'https://genai.owasp.org/llm-top-10/', 'the main list of application risks']],
  related: [['excessive-agency', 'Excessive agency in AI agents'], ['mcp-tool-poisoning', 'MCP tool poisoning'], ['agent-memory-poisoning', 'Agent memory poisoning']] },

{ id: 'iam', name: 'Identity and access', title: 'AI and Identity Security: Deepfakes, Voice Cloning and Agents',
  short: 'Deepfakes, voice cloning and agent identities',
  intro: 'AI changes identity in two ways. Attackers use it to copy faces, voices and writing. Organisations now also have to manage AI agents as identities of their own.',
  risks: [
    ['Deepfakes that pass checks', 'critical', 'Cloned voices and live face swaps fool people and some biometric systems. Attackers can also feed fake video straight into the camera stream.'],
    ['Impersonation at scale', 'high', 'Language models write personal, fluent phishing messages in any language. A cloned voice can follow up by phone.'],
    ['Synthetic identities', 'high', 'Fake faces and documents combined with real stolen data pass automated sign-up and hiring checks.'],
    ['Agents without their own identity', 'high', 'Agents share service accounts or borrow a full user session. Access is too broad, and nobody can tell who did what.'],
  ],
  controls: [
    ['Use login methods that AI cannot copy', ['Move to passkeys or other FIDO2 methods. A deepfake does not help an attacker against them.', 'Do not accept voice alone as proof of identity.', 'Strengthen help desk checks for password and device resets.']],
    ['Verify requests, not faces', ['Confirm payments and changes of bank details through a number you already know.', 'Require two people for large transfers, whoever asks.', 'Make it normal for staff to pause and check a request from a senior person.']],
    ['Manage agent identities', ['Register each agent with an owner, a purpose and an end date.', 'Issue short-lived tokens limited to the task, and pass on the user\'s own rights.', 'Review and revoke unused OAuth grants.']],
  ],
  incidents: [
    ['2025', 'Salesloft Drift tokens', 'Attackers stole OAuth tokens from an AI chat integration and used them to export Salesforce data from hundreds of organisations.', 'An integration token is a login. Track it and limit it.'],
    ['2024', 'Arup deepfake call', 'An employee in Hong Kong joined a video call where the other people, including the finance chief, were fake. The company lost about 25 million US dollars.', 'Seeing and hearing someone is no longer proof.'],
    ['2024', 'Fake IT worker at KnowBe4', 'The security training company hired a person who turned out to be a North Korean operative with a stolen identity and an AI-altered photo. It caught them on the first day.', 'Check identity again when a new starter gets a device.'],
    ['2023', 'Voice clone and a bank account', 'A Vice journalist used an AI copy of their own voice to get into their account at a UK bank.', 'Voice biometrics need a second factor.'],
  ],
  tools: [['FIDO Alliance passkeys', 'https://fidoalliance.org/passkeys/', 'login that resists phishing'], ['NIST SP 800-63-4', 'https://pages.nist.gov/800-63-4/', 'digital identity guidelines'], ['C2PA', 'https://c2pa.org/', 'standard for recording where media came from']],
  related: [['agent-identity-abuse', 'Agent identity and credential abuse'], ['misinformation', 'AI-generated misinformation']] },

{ id: 'gov', name: 'Governance and ethics', title: 'AI Governance: EU AI Act Dates, Bias, Drift and Oversight',
  short: 'Regulation, bias, explainability and drift',
  intro: 'A system can be secure and still cause harm or break the law. Governance decides which AI is used, who owns it and how you notice when it goes wrong.',
  risks: [
    ['Bias and discrimination', 'high', 'A model trained on past decisions repeats their unfairness at scale. Leaving out protected attributes does not help when postcode or school stands in for them.'],
    ['Breaking AI and privacy rules', 'high', 'The EU AI Act, privacy law and sector rules all apply at once, and their dates move. Fines under the AI Act reach 35 million euros or 7% of worldwide turnover for prohibited uses.'],
    ['Decisions nobody can explain', 'high', 'If the reasons for a decision are unknown, people cannot challenge it and teams cannot fix it.'],
    ['Drift and silent failure', 'medium', 'The world changes and the model does not. Accuracy falls slowly while the system looks healthy.'],
  ],
  controls: [
    ['Know what you run', ['Keep an inventory of AI systems with owner, purpose, data and risk level.', 'Assess impact before launch and after major changes.', 'Use NIST AI RMF or ISO/IEC 42001 to give the programme a structure.']],
    ['Test for fairness and explain results', ['Choose fairness measures with the people affected and test each group separately.', 'Prefer a simple model when the decision has legal weight.', 'Offer a real way to appeal to a person.']],
    ['Watch it in use', ['Track input drift, quality and complaints, with limits that trigger a review.', 'Plan how to switch a system off, and practise it.', 'Report and learn from AI incidents like any other.']],
  ],
  extra: `<h2 id="eu-ai-act">EU AI Act dates</h2><p>The 2026 Digital Omnibus, Regulation (EU) 2026/1744, moved the main high-risk deadlines.</p>
<div class="table-scroll"><table class="stack"><thead><tr><th scope="col">Date</th><th scope="col">What applies</th></tr></thead><tbody>
<tr><th scope="row">2 February 2025</th><td>Prohibited practices</td></tr>
<tr><th scope="row">2 August 2025</th><td>Duties for general-purpose AI models</td></tr>
<tr><th scope="row">2 August 2026</th><td>Transparency duties in Article 50</td></tr>
<tr><th scope="row">2 December 2026</th><td>Two further prohibited practices added by the Omnibus</td></tr>
<tr><th scope="row">2 December 2027</th><td>High-risk systems listed in Annex III</td></tr>
<tr><th scope="row">2 August 2028</th><td>High-risk AI in products covered by Annex I</td></tr>
</tbody></table></div>`,
  incidents: [
    ['2023', 'Italy and ChatGPT', 'The Italian data protection authority stopped ChatGPT for about a month over its legal basis for using personal data and the lack of age checks.', 'Settle the legal basis before launch.'],
    ['2020', 'UK exam grades', 'An algorithm lowered about 39% of the grades that teachers in England had predicted for A-level students. The government withdrew it within days.', 'People need a way to challenge a result that shapes their life.'],
    ['2018', 'Amazon recruiting tool', 'Amazon dropped a model that marked down CVs containing the word "women\'s". It had learned from ten years of mostly male applications.', 'Test outcomes, not only inputs.'],
  ],
  tools: [['NIST AI RMF', 'https://airc.nist.gov/', 'framework for managing AI risk'], ['Fairlearn', 'https://fairlearn.org/', 'measure and reduce unfairness'], ['SHAP', 'https://github.com/shap/shap', 'explain model predictions'], ['Evidently', 'https://github.com/evidentlyai/evidently', 'watch for drift']],
  related: [['regulatory-noncompliance', 'Regulatory non-compliance'], ['bias-fairness', 'Bias and fairness failures'], ['shadow-ai', 'Shadow AI']] },
].map((l, i) => ({ ...l, n: i + 1, related: l.related.map(([id, t]) => [t, `${R}${id}.html`]) }));
