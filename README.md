# Java Concurrency Lab

Open `index.html` in a browser to explore 15 interactive sections. The app runs locally and uses no network dependencies. Executor saturation and connection acquisition are computed from the controls. The other sections walk through curated timelines so the important interleavings are easy to reproduce.

Use a scenario's fragment to link straight to it, for example `index.html#callable`, `index.html#hikari`, or `index.html#context`. The three article drafts use relative links so they also work from the published site. When pasting into Medium, replace relative simulator links with the published HTTPS URL plus the same fragment.

## Publish the simulator on GitHub Pages

Add the files to the root of a new repository and push to your publishing branch. In repository settings, open Pages and select that branch and the root folder as the source. Use the HTTPS URL shown in Pages settings as the base for links in Medium and LinkedIn.

The model includes discrete scheduling assumptions. The connection simulation gives a return at the exact deadline priority over timeout. Real boundary outcomes depend on timing. The executor simulation models a single submitter, FIFO queueing, and no idle worker retirement during the run.

Start with the Thread Pool scenario to see how the executor admits, queues, and rejects tasks.
