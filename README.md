# Project Description

## Supported Version

Node 20.18.1  
NPM 10.8.2  
yarn 1.22.22

## Pre-requisite setup

Make sure your environment is a node 20 suite and yarn is available. If it's ready, see [Getting Started](#getting-started), and if not, keep reading.

### Install NVM on Windows

- Download the `NVM`,follow the installation instructions.
- After installation, open a command prompt or PowerShell window and verify by running:

```bash
nvm --version

# Once NVM is installed, you can install Node.js 20.x by running the following command:
nvm install 20

nvm list

# Use node version which in list, e.g. 20.18.1
nvm use 20.18.1

# To confirm that Node.js 20 is being used, check the version
node --version
```

### Install Yarn

```bash
# Install Yarn globally
npm install -g yarn

# Check if Yarn was installed successfully
yarn --version
```

## Getting Started

First, run the development server:

```bash
# Install dependencies (run this only the first time)
yarn install

# Start the development server (git bash command)
yarn dev
```

Open [http://localhost:3000](http://localhost:3000) with your browser to see the result.

## Route description
*Pre-requisite(s)*
- [X] For testing the route, you should own 2 thinkific account.
- [X] One of the thinkific account should have course `Webhook poc` enrolled and will be able to replicate the 200 case.
- [X] One of the thinkific account should not have course `Webhook poc` enrolled and will be able to replicate the 403 case.
- [X] The database should be restored in your environment when you setup.
- [X] The speak exercise scheduler will help to synchronize the latest user list daily.

---

1. *Lesson Page*  
Page description: This page is a dialogue demo for the course exercises.  
Route: [http://localhost:3000/lesson](http://localhost:3000/lesson)  
2. *Exercise Demo Page* (Deliverable of sprint 1)*  
Page description: This page is impersonate user authentication.  
Route: [http://localhost:3000/exercise?courseId=[COURSE_ID]&email=[EMAIL]&date_created=[DATE_CREATED]](http://localhost:3000/exercise?courseId=[COURSE_ID]&email=[EMAIL]&date_created=[DATE_CREATED])  
where `COURSE_ID` is the course Id from `Speak Exercise Database`;  
where `EMAIL` is the email address of the thinkific user email;  
where `DATE_CREATED` is the created date of the thinkific user;  

Scenario 1: 200 OK  
```sh
# debug path: https://localhost:3000/exercise?courseId=70591d7a-54be-4a6d-aa9c-782852e9feb6&email={{email}}&date_created={{date_created}}
```
Scenario 2: 401 Unauthorized  
```sh
# debug path: https://localhost:3000/exercise?courseId=70591d7a-54be-4a6d-aa9c-782852e9feb75&email=mickey-mouse@chunwo.com&date_created=2024-01-01
```
Scenario 3: 403 Forbidden  
```sh
# debug path: https://localhost:3000/exercise?courseId=70591d7a-54be-4a6d-aa9c-782852e9feb7&email={{email}}&date_created={{date_created}}
```

## IDE setup

### Mandatory Extension

Make sure you have install all this extension and set Default formatter to Prettier - Code formatter. To set default formatter press ctrl+shift+p to open command at the top and >Preferences: Open Settings (UI) then search for default formatter

- ESLint
- Prettier - Code formatter
- Stylelint

### Extension might be helpful

- Auto Import - Make the ide find your components smarter
- Auto Rename Tag - Automatically rename paired HTML/XML tag
- change-case - Include command to change different case like camel(react CSS Properties), kebab(CSS Properties)
- Code Spell Checker - To avoid spelling mistake
- Insert Numbers - Inserting different number for testing loop
- Sort lines - Sorting for
- Todo Tree - Mark TODO: comment and check it later
- Turbo Console Log - Make adding test log faster
- vscode-styled-components - Add clarity to styled-components

## Styling

Use antd UI package through out the project, mui will not to be used.
Use styled component or modules scss but not both at the same time

## Dev Server Deployment

```bash
yarn buildDev
cp -r ./.next/static ./.next/standalone/.next && cp -r ./public ./.next/standalone
# drag ./.next/standalone to server and run ./standalone/server.js
npx cross-env PORT=2998 node ./standalone/server.js
# run with pm2
npx cross-env PORT=2998 npx pm2 start ./standalone/server.js
# setup proxy server without iis, copy key.pem & cert.pem to root directory
npx local-ssl-proxy --key key.pem --cert cert.pem --source 3000 --target 2998
```

## Project Structure
```
.gitlab/                        - merge request template
.husky/                         - block unwanted commit (not in used at the moment)
.vscode/                        - ide configuration
docker/                         - Dockerfile for building docker standalone server
env/                            - different environment .env, copy to root as .env
public/                         - static file like standard html
src/
---api/
    ---call/                    - api hooks
        ---model/               - class object when you need extra function and align frontend object to backend object
        ---serverTypes/         - server type declaration
    ---assets/                  - store the SVG icon and change the styling settings using code
    ---components/              - commonly use across every places in your page
    ---constant/                - constant of list/variable
    ---hooks/                   - reusable hook
    ---pageComponents/          - page section, component that is just usable in specific pages
    ---pages/                   - page location, remember that the name is the route
        ---_app.tsx - every page is using this as a base, add global css here
    ---redux/                   - only use this when you need global variable
    ---provider/                - Manage and share components (now only manage and share WebSocket connections)
    ---styles/                  - global style
    ---theme/theme.module.scss  - manage color variable (will be retired after `antd` theme integration)
    ---utils/                   - manage function to use that is not a hook and not service related
    ---theme.tsx                - ready to use to customize the theme with Ant Design

```

## Docker local build

1. Download and configure `Docker Desktop` first.  
2. Check the docker status.  
```bash
#Check that Docker is installed
docker --version

#Check that the Docker service is running
docker info
```
3. Run the command to build an image
```bash
docker build -f ./docker/(dev|uat|production)/Dockerfile -t seechange:<YOUR_IMAGE_TAG> .

# You can see the image seechange, tag dev
docker images

# Make sure that the port you are running on is not occupied, port 2998 is used as an example, but you can use other ports that are not occupied
# Run the container with port mapping (3000 inside the container to 2998 on the host)
docker run -d -p 2998:3000 --name seechange-frontendcodebase seechange:<YOUR_IMAGE_TAG>

# Check to see if the container was successfully started
docker ps
```


## Docker for production

1. Run following docker command to build docker

```bash
make deploy-production
# or in breakdown
# the docker is tagged with source.chunwo.com:5050/team/dotnet/seechange-frontendcodebase
# which must be the same as the push url
make build-production

# login gitlab docker registry
docker login source.chunwo.com:5050

# Note for different env use different tag, use latest for prd
# like source.chunwo.com:5050/team/dotnet/seechange-frontendcodebase:uat

# Push to docker registry
docker push source.chunwo.com:5050/team/dotnet/seechange-frontendcodebase:<YOUR_IMAGE_TAG>

```

2. To test your docker image in local pc, you should clone the repository, say the path is `C:\Users\itdev\Desktop`.
Then execute the following command:
```bash
cd C:\Users\itdev\Desktop
# we want to ignore error
# because of there maybe no existing container
# check log after run
make deploy-seechange-frontendcodebase -i

# or in breakdown

# login gitlab docker registry
docker login source.chunwo.com:5050

# pull image
docker image pull source.chunwo.com:5050/team/dotnet/seechange-frontendcodebase:<YOUR_IMAGE_TAG>

# stop docker container
docker stop seechange-frontendcodebase

# delete container
docker rm seechange-frontendcodebase

# run docker
# detach mode
# name container seechange-frontendcodebase for stop/delete without checking tag id
# auto restart
# port forward pc 2998 to docker 3000
docker run -d --name seechange-frontendcodebase --restart unless-stopped -p 2998:3000 source.chunwo.com:5050/team/dotnet/seechange-frontendcodebase:<YOUR_IMAGE_TAG>

```
