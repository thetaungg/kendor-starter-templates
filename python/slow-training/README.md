# Training barely got faster on the GPU

Lumen Telecom predicts which customers are about to leave. The model used to train overnight on a CPU
server. Priya, who looks after it, moved it to a GPU last week:

> I expected it to fly. An epoch is barely faster than on the old server, and checking accuracy got
> slower. `nvidia-smi` says the GPU is busy a few percent of the time. What is it waiting for?

You have **60 minutes**.

## What we need

1. **Measure first.** Run `python bench.py` (and `--device cpu` to compare) and find where the time goes.
   Write it down in [`NOTES.md`](NOTES.md).
2. **Make training and evaluation fast on the GPU.** Change `training.py`, and `model.py` if you need to.
3. **A model just as good.** The accuracy `bench.py` prints should stay where it is. Exactly the same
   numbers aren't needed: say in the notes if you traded any precision for speed.
4. **Before and after.** Put the timings in the notes.

## Working here

- `nvidia-smi` shows the GPU and how busy it is. `watch -n 0.5 nvidia-smi` in a second terminal while
  `bench.py` runs tells you a lot.
- `python -m torch.utils.bottleneck bench.py` and `torch.profiler` are there if you want them.
- The **Tests** tab runs `test_training.py` on the CPU. They check results, not speed.

```
training.py      the training loop and the evaluation: most of your work is here
model.py         the network
data.py          the made-up customers (read-only)
bench.py         the timing (read-only)
device.py        picks the GPU when there is one
```

Keep `train_epoch(...)` and `evaluate(...)`, what they take and what they return: the nightly job and
the tests call them. You may add arguments with defaults.
