"""Which device the code runs on: the GPU when there is one, else the CPU."""

import torch


def pick_device() -> torch.device:
    if torch.cuda.is_available():
        return torch.device("cuda")

    return torch.device("cpu")


def describe(device: torch.device) -> str:
    if device.type != "cuda":
        return "CPU (no GPU in this sandbox)"

    props = torch.cuda.get_device_properties(device)
    memory_gb = props.total_memory / 1024**3

    return f"{props.name}, {memory_gb:.0f} GB, CUDA {torch.version.cuda}"
