# HomeStack deployment

Machina Visualis will be a native HomeStack service, not a third-party manifest.
The source daemon runs on compute hosts; only mv-server is deployed as an
unprivileged OCI-based LXC. The current HomeStack authoring contract is
https://github.com/hipotures/homestack/tree/main/.agents/skills/homestack-service.

Use manifest schema 3: .homestack/services/machina-visualis/{service,defaults,inputs}.yaml.
The runtime source has been added but the image is not yet built and measured. Drafts are deliberately outside the
discovery path in deploy/homestack/; do not publish an active manifest claiming
unmeasured defaults or a nonexistent image. Complete the runtime, implement
health/status, verify persistence and the image, measure resources and then
activate the three manifests. No private IPs, domains, CTIDs, secrets or storage
identifiers belong in Git. HomeStack and the operator own actual deployment.
