# PyTorch on a GPU (Python)

A small PyTorch classifier that trains on the sandbox's own NVIDIA GPU: a T4G with 16 GB.

```bash
nvidia-smi                       # the GPU, its memory and what runs on it
python train.py                  # trains on the GPU and times each epoch
python train.py --device cpu     # the same on the CPU, to compare
pytest                           # the tests, on the CPU
```

Python comes with the CPU build of PyTorch. Where the sandbox has a GPU, the install adds the CUDA build of
the same version (`requirements-gpu.txt`), so the same code runs on either. Without a GPU, `train.py` says
so and runs on the CPU.

## Files

- `model.py`: the classifier and its accuracy.
- `train.py`: made-up data, the training loop and the timing.
- `device.py`: picks the GPU when there is one.
- `test_model.py`: read-only tests.
