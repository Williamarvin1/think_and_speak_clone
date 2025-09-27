.PHONY: build-development
build-development: ## Build the development docker image.
	DOCKER_BUILDKIT=1 docker compose -f docker/development/docker-compose.yml build

.PHONY: deploy-development
deploy-development: ## Build and deploy the development docker image to gitlab with tag development
	docker login source.chunwo.com:5050
	make build-development
	docker push source.chunwo.com:5050/aai/seechange-frontendcodebase:dev

.PHONY: start-local-development
start-local-development: ## Start the development docker container in Local.
	docker compose -f docker/development/docker-compose.yml up -d

.PHONY: stop-local-development
stop-local-development: ## Stop the development docker container in Local.
	docker compose -f docker/development/docker-compose.yml down

.PHONY: build-uat
build-uat: ## Build the uat docker image.
	DOCKER_BUILDKIT=1 docker compose -f docker/uat/docker-compose.yml build

.PHONY: deploy-uat
deploy-uat: ## Build and deploy the uat docker image to gitlab with tag uat
	docker login source.chunwo.com:5050
	make build-uat
	docker push source.chunwo.com:5050/team/dotnet/seechange-frontendcodebase:uat

.PHONY: start-local-uat
start-local-uat: ## Start the uat docker container in Local.
	docker compose -f docker/uat/docker-compose.yml up -d

.PHONY: stop-local-uat
stop-local-uat: ## Stop the uat docker container in Local.
	docker compose -f docker/uat/docker-compose.yml down

.PHONY: build-production
build-production: ## Build the production docker image.
	DOCKER_BUILDKIT=1 docker compose -f docker/production/docker-compose.yml build

.PHONY: deploy-production
deploy-production: ## Build and deploy the production docker image to gitlab
	docker login source.chunwo.com:5050
	make build-production
	docker push source.chunwo.com:5050/team/dotnet/seechange-frontendcodebase

.PHONY: start-local-production
start-local-production: ## Start the production docker container in Local.
	docker compose -f docker/production/docker-compose.yml up -d

.PHONY: stop-local-production
stop-local-production: ## Stop the production docker container in Local.
	docker compose -f docker/production/docker-compose.yml down
