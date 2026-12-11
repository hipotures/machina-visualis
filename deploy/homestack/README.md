# Deployment handoff

The draft Containerfile and two YAML files here express the planned image, invariant service and inputs. Generate and commit Cargo.lock after dependency resolution succeeds; the image build intentionally requires --locked.
Do not activate these until a real OCI image passes the HomeStack preflight.
Create defaults.yaml with measured cores, memory, rootfs and persistence sizing,
swap 0M, hostname machina-visualis, instances 1, placement single and state_model
local. The persistent mount is /home/app; all SQLite DB/WAL/SHM and configuration
live under /home/app/data. Set persistence.size to the measured/planned retention
budget (operator-overridable); the draft below deliberately omits it.
Implement /health/live, /health/ready and /.well-known/homestack/status exactly
as documented in the HomeStack skill. Optional offline sources must not make
the whole service unready. Bind private HTTP, serve no private archive publicly
without authorization. No automatic Pangolin exposure is assumed.
Choose and test a minimal pinned base image and an OCI ENTRYPOINT for mv-server;
build single linux/amd64, publish anonymously pullable GHCR numeric SemVer
tags only from machina-visualis-X.Y.Z Git release tags. No Python scripts:
a Rust or shell release helper is appropriate. Follow the upstream preflight
and immutable release rules. Do not deploy from this draft.
