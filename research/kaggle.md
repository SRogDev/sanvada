# Kaggle GPU runbook

Kaggle is the free GPU route for Sanvada's research training runs. Nothing
here trains a model: this page only wires up the API and proves GPU access
works. The training spec that will actually run on it is
`training/SELECTION_MODEL_TRAINING.md` — frozen since 2026-10-06 and still
**not executed, for lack of GPU in this environment**.

## What is verified (2026-11-29)

A private GPU kernel pushed through the Kaggle API completed and reported:

- **torch 2.11.0+cu130, CUDA available, 2× Tesla T4 16 GB**
- Free GPU quota: **~30 h/week** (sessions up to 12 h, resets Saturday 00:00 UTC)
- Free TPU quota: **~20 h/week** (sessions up to 9 h)
- The "Daily AI Models $10/day / Monthly AI Models $100/month" quota applies
  to **Kaggle Benchmarks** (running model evaluations), not to notebook GPU.

The credential used for that verification is the Kaggle API key stored in
Muse's Secure Vault (account `rogeroria`), shared with the SkillGen project.
It is **not** in this repository and must never be committed to it.

## Setup

Create the API token once, on Kaggle:

1. Kaggle → profile picture → Settings → API → **Create New Token**.
   This downloads `kaggle.json` with your username and key.
2. Place it at `~/.kaggle/kaggle.json` and restrict it:
   `chmod 600 ~/.kaggle/kaggle.json`.
3. Or export the two values instead:
   `KAGGLE_USERNAME` and `KAGGLE_KEY`.

The helper script accepts either source, env vars first. Nothing in this
repo reads the key from a file inside the repository; the root `.gitignore`
blocks `kaggle.json` and `.kaggle/` as a second line of defense.

Phone verification (Settings → Phone Verification) is required before
Kaggle grants GPU or internet in notebooks.

## Smoke test

Proves the account really has GPU before any real run:

```bash
python scripts/kaggle_smoke.py --dry-run   # print the push payload, push nothing
python scripts/kaggle_smoke.py             # push, wait, print GPU: YES/NO
```

It pushes a private one-cell notebook (`gpu-smoke-test`, GPU on, internet
off) that prints the torch version, `torch.cuda.is_available()`,
device count and names, and `nvidia-smi` output, then polls the kernel
status until it completes and reports the verdict. Expected output:
`GPU: YES — Tesla T4`.

## Pushing a real training kernel

The same API the script uses (`https://www.kaggle.com/api/v1`):

- `POST /kernels/push` — body: `newTitle`, `language: python`,
  `kernelType: notebook`, `isPrivate: true`, `enableGpu: true`,
  `enableInternet: false`, `text`: the notebook JSON as a string.
- `GET /kernels/status?userName=<user>&kernelSlug=<slug>` — `complete` / `error`.
- `GET /kernels/output?userName=<user>&kernelSlug=<slug>` — `log` entries
  (`stream_name`, `data`) and output files.

Keep training notebooks private. Record the exact PyTorch build, GPU model,
and kernel ref with every run — the same reproducibility rule as local runs.

## Rules

- Never commit `kaggle.json`, `.env`, or any credential to this repo.
- Never train on a frozen test set (LaMP-2's user-based split has zero
  overlap by construction — keep it that way).
- A failed GPU run is a finding, not a reason to re-run silently: note it
  where the run is recorded.
