# Appends every cell run in JupyterLab to notebook-runs.log, so reviewers can see what was run and when,
# including shell commands (!pip, %%bash) that never reach Kendor's terminal. Test runs don't load this file.
import datetime
import os

_LOG = os.path.join(os.getcwd(), "notebook-runs.log")


def _kendor_log_cell(info):
    source = (info.raw_cell or "").rstrip()

    if not source:
        return

    notebook = os.environ.get("JPY_SESSION_NAME", "")
    notebook = os.path.basename(notebook) if notebook else "notebook"
    stamp = datetime.datetime.now(datetime.timezone.utc).strftime("%Y-%m-%d %H:%M:%S UTC")
    lines = ["    " + line for line in source.splitlines()]

    try:
        with open(_LOG, "a", encoding="utf-8") as log:
            log.write(f"{stamp}  {notebook}\n" + "\n".join(lines) + "\n\n")
    except OSError:
        pass


get_ipython().events.register("pre_run_cell", _kendor_log_cell)
