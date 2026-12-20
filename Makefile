.PHONY: install install-local doctor skill

install:
	git pull --ff-only
	$(MAKE) install-local

install-local:
	bash scripts/install-mv-source.sh $(if $(BIND),--bind "$(BIND)") $(if $(filter 1,$(NO_LINGER)),--no-linger)

doctor:
	"$${HOME}/.local/bin/machina-visualis" doctor

skill:
	@cat skills/experiment-telemetry/SKILL.md
