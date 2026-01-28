# Recursive TODO App

This is my attempt on a recursive TODO app using React with Typescript.

Since it was written in roughly 3 hours, it's very lacking. Another reason for why this code base is lacking is that it has been a few years since I touched a react project.

## Getting Started

```bash
npm install
npm run dev
```

Or using Docker:

```bash
docker build -t my-app .

# Run the container
docker run -p 3000:3000 my-app
```

## Thoughts on DevOps

I would use Github Actions for obvious and simple reasons. First, this project's source code is hosted on Github. Second, I'm most familiar with Github Actions (followed by Gitlab CI/CD).

My attempt would be to setup a multi-stage CI/CD pipeline with the following stages:

1. Install dependencies. Possibly cache dependencies (e.g. node_modules) for less runtime/costs.
1. Linting
1. Unit tests
1. (Optional) integration tests ensuring integrations with other services like APIs (Appwrite) works as intended.
1. (Optional) end-to-end tests to test real world application. (Most "expensive" tests)
1. Build and push the image to a registry (e.g. Docker Hub or GHCR)
1. Deploy the image to a production environment (e.g. cloud). (Only for master/main branch!)

It is possible to run some of the steps in parallel which would reduce ci/cd time significantly.

Since this projects scale is small, I would probably leave out integration and end-to-end tests completely. While I certainly agree that these tests are also important, development time is as well. I would prefer to focus on writing clean code which is fully unit tested and to make sure that the project works as expected before investing time in these tests.

Depending on the projects scale, it may make sense to run some expensive tests (integration tests and/or end-to-end tests) in a separate, optional stage which is only triggered for specific branches or pull requests. For exmaple, before merging into master/main.
