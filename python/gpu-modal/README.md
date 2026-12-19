# PyTorch with a GPU on Modal (Python)

Top-k cosine similarity in PyTorch: for each query vector, the k rows of a corpus that point the most the
same way. The same code runs on the sandbox's CPU and on a GPU in the cloud.

## How the GPU part works

The sandbox has no GPU. `gpu.py` sends `similarity.py` to [Modal](https://modal.com), which runs it on an
NVIDIA T4 and sends the result back. You pay Modal by the second, only while it runs.

```bash
python gpu.py                                # CPU here, then the GPU on Modal
python gpu.py --queries 20000 --corpus 200000
```

It needs a Modal token in `.env`: copy `.env.example` and fill it in. Without one, `gpu.py` times the
CPU and skips the GPU.

## Test it

```bash
pytest
```

The tests run on the CPU, so they pass without a token.

## Files

- `similarity.py`: the code that runs on either device.
- `gpu.py`: the Modal app (`gpu="T4"`; change it to `"L4"` or `"A10G"` for a faster GPU) and the timing.
- `test_similarity.py`: read-only tests.
