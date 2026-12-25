const deepLearning = {
  id: 'deep-learning',
  title: 'Deep Learning',
  color: 'indigo',
  category: 'AI & ML',
  description: 'PyTorch tensors, models, the training loop, losses, optimizers, and debugging neural nets',
  sections: [
    {
      title: 'Tensors',
      items: [
        { label: 'Creating', language: 'python', code: `import torch

torch.tensor([[1., 2.], [3., 4.]])
torch.zeros(3, 4); torch.ones(3, 4)
torch.randn(32, 10)              # standard normal
torch.arange(0, 10, 2)
torch.from_numpy(arr)            # shares memory with the NumPy array` },
        { label: 'Shape ops', language: 'python', code: `x.shape                # torch.Size([32, 10])
x.reshape(4, -1)       # -1 = infer this dimension
x.unsqueeze(0)         # add a dim at position 0
x.squeeze()            # drop size-1 dims
x.permute(0, 2, 1)     # reorder dims
torch.cat([a, b], dim=0)
torch.stack([a, b])    # new leading dim`, note: 'Most bugs in neural nets are shape bugs. Print shapes at every layer when stuck' },
        { label: 'Device', language: 'python', code: `device = 'cuda' if torch.cuda.is_available() else 'cpu'
model.to(device)
x = x.to(device)`, note: 'Model and inputs must be on the same device' },
        { label: 'Autograd', language: 'python', code: `w = torch.randn(3, requires_grad=True)
loss = (w ** 2).sum()
loss.backward()        # fills w.grad
w.grad                 # 2 * w
x.detach()             # stop tracking gradients` },
      ]
    },
    {
      title: 'Defining a Model',
      items: [
        { label: 'nn.Module', language: 'python', code: `import torch.nn as nn

class MLP(nn.Module):
    def __init__(self, n_in, n_hidden, n_out):
        super().__init__()
        self.net = nn.Sequential(
            nn.Linear(n_in, n_hidden),
            nn.ReLU(),
            nn.Dropout(0.2),
            nn.Linear(n_hidden, n_out),
        )

    def forward(self, x):
        return self.net(x)       # return raw logits

model = MLP(784, 256, 10)
sum(p.numel() for p in model.parameters())  # parameter count` },
        { label: 'Common layers', language: 'text', code: `nn.Linear(in, out)            fully connected
nn.Conv2d(in_ch, out_ch, k)   image features
nn.Embedding(vocab, dim)      token id -> vector
nn.LSTM / nn.GRU              sequences (older)
nn.MultiheadAttention         attention
nn.BatchNorm1d / 2d           normalize over the batch (CNNs)
nn.LayerNorm(dim)             normalize over features (transformers)
nn.Dropout(p)                 randomly zero activations in training` },
        { label: 'Conv output size', language: 'text', code: `out = floor((W - K + 2P) / S) + 1

W = input size, K = kernel, P = padding, S = stride
"same" size with stride 1: P = (K - 1) / 2   (K=3 -> P=1)` },
      ]
    },
    {
      title: 'The Training Loop',
      items: [
        { label: 'Train + evaluate', language: 'python', code: `opt = torch.optim.AdamW(model.parameters(), lr=3e-4)
loss_fn = nn.CrossEntropyLoss()

for epoch in range(epochs):
    model.train()
    for xb, yb in train_loader:
        xb, yb = xb.to(device), yb.to(device)
        opt.zero_grad()
        loss = loss_fn(model(xb), yb)
        loss.backward()
        opt.step()

    model.eval()
    correct = 0
    with torch.no_grad():
        for xb, yb in val_loader:
            xb, yb = xb.to(device), yb.to(device)
            correct += (model(xb).argmax(1) == yb).sum().item()
    print(epoch, correct / len(val_loader.dataset))`, note: 'model.train()/eval() switch dropout and batch-norm behavior. no_grad() saves memory during evaluation' },
        { label: 'Data loading', language: 'python', code: `from torch.utils.data import Dataset, DataLoader, TensorDataset

ds = TensorDataset(X_tensor, y_tensor)
train_loader = DataLoader(ds, batch_size=64, shuffle=True)

class MyData(Dataset):
    def __len__(self): return len(self.items)
    def __getitem__(self, i): return self.x[i], self.y[i]`, note: 'Shuffle the training set, not the validation set' },
        { label: 'Save & load', language: 'python', code: `torch.save(model.state_dict(), 'model.pt')

model = MLP(784, 256, 10)
model.load_state_dict(torch.load('model.pt', map_location=device))
model.eval()`, note: 'Save the state_dict (weights), not the whole object, so the file survives code refactors' },
      ]
    },
    {
      title: 'Loss Functions',
      items: [
        { label: 'Which loss', language: 'text', code: `Multi-class (one label)    nn.CrossEntropyLoss   input: logits [N, C], target: class ids [N]
Binary / multi-label       nn.BCEWithLogitsLoss  input: logits, target: floats 0/1
Regression                 nn.MSELoss            sensitive to outliers
Regression, robust         nn.L1Loss / nn.HuberLoss`, note: 'Both CrossEntropyLoss and BCEWithLogitsLoss apply softmax/sigmoid internally. Do not add one in the model' },
        { label: 'Cross-entropy intuition', language: 'text', code: `loss = -log(p_correct_class)

p = 0.9  -> 0.105
p = 0.5  -> 0.693
p = 0.1  -> 2.303
Random guess over C classes starts near ln(C)  (10 classes -> 2.30)`, note: 'If your initial loss is far from ln(C), the initialization or labels are off' },
      ]
    },
    {
      title: 'Optimizers & Schedules',
      items: [
        { label: 'Optimizers', language: 'python', code: `torch.optim.SGD(params, lr=0.1, momentum=0.9)
torch.optim.Adam(params, lr=1e-3)
torch.optim.AdamW(params, lr=3e-4, weight_decay=0.01)  # good default`, note: 'AdamW decouples weight decay from the gradient update, which regularizes more reliably than Adam + L2' },
        { label: 'Learning-rate schedule', language: 'python', code: `sched = torch.optim.lr_scheduler.CosineAnnealingLR(opt, T_max=epochs)
# call once per epoch, after the epoch's opt.step() calls
sched.step()`, note: 'Warmup then decay is the standard recipe for transformers' },
        { label: 'Gradient clipping', language: 'python', code: `loss.backward()
torch.nn.utils.clip_grad_norm_(model.parameters(), max_norm=1.0)
opt.step()`, note: 'Prevents exploding gradients in RNNs and transformers' },
      ]
    },
    {
      title: 'Activations & Normalization',
      items: [
        { label: 'Activations', language: 'text', code: `ReLU     max(0, x)             default for hidden layers; can "die" at 0
GELU     smooth ReLU            transformers
Sigmoid  1 / (1 + e^-x)         outputs (0, 1); saturates, avoid in deep hidden layers
Tanh     outputs (-1, 1)        zero-centered sigmoid
Softmax  e^xi / Σ e^xj          turns logits into a probability distribution` },
        { label: 'Initialization & norms', language: 'text', code: `He / Kaiming init   ReLU networks (PyTorch Linear/Conv default is Kaiming-uniform)
Xavier / Glorot     tanh / sigmoid networks
BatchNorm           stabilizes CNN training; behaves differently in eval mode
LayerNorm           per-example, works with batch size 1; used in transformers
Residual (x + f(x)) lets gradients flow through very deep nets` },
      ]
    },
    {
      title: 'Debugging Training',
      items: [
        { label: 'Checklist', language: 'text', code: `1. Overfit a single batch first: loss should go to ~0
2. Check the initial loss matches the expected value (ln C)
3. Visualize a few inputs + labels after the DataLoader
4. Loss is NaN        -> lower lr, clip gradients, check for log(0) or divide by 0
5. Loss flat          -> lr too low, frozen params, wrong labels, missing zero_grad()
6. Loss oscillates    -> lr too high, batch too small
7. Train ↓, val ↑     -> overfitting: more data, augmentation, dropout, weight decay, early stop` },
        { label: 'Learning-rate rules of thumb', language: 'text', code: `Adam/AdamW   1e-4 to 1e-3   (3e-4 is a common start)
SGD          0.01 to 0.1 with momentum 0.9
Fine-tuning  1e-5 to 5e-5  (pretrained weights need small steps)
Bigger batch -> can usually take a larger lr` },
        { label: 'Transfer learning', language: 'python', code: `import torchvision

model = torchvision.models.resnet18(weights='DEFAULT')
for p in model.parameters():
    p.requires_grad = False              # freeze the backbone
model.fc = nn.Linear(model.fc.in_features, n_classes)  # new head trains`, note: 'Start frozen, then unfreeze the top layers with a lower lr if you need more accuracy' },
      ]
    },
    {
      title: 'Architectures',
      items: [
        { label: 'Pick one', language: 'text', code: `Tables          gradient boosting first, then an MLP\nImages          pretrained CNN (ResNet, EfficientNet) or ViT\nText            pretrained transformer\nSequences       transformer; LSTM or GRU for small, streaming data\nGenerating      diffusion (images), autoregressive transformer (text)\nEmbeddings      two towers with a contrastive loss` },
        { label: 'Small CNN', language: 'python', code: `model = nn.Sequential(\n    nn.Conv2d(3, 32, 3, padding=1), nn.BatchNorm2d(32), nn.ReLU(), nn.MaxPool2d(2),   # 32x32 -> 16x16\n    nn.Conv2d(32, 64, 3, padding=1), nn.BatchNorm2d(64), nn.ReLU(), nn.MaxPool2d(2),  # -> 8x8\n    nn.Flatten(), nn.Linear(64 * 8 * 8, 10),\n)` },
        { label: 'Self-attention', language: 'python', code: `import math\nimport torch\n\ndef attention(q, k, v, mask=None):              # (batch, heads, tokens, dim)\n    scores = q @ k.transpose(-2, -1) / math.sqrt(k.size(-1))\n    if mask is not None:\n        scores = scores.masked_fill(mask == 0, float("-inf"))\n    return scores.softmax(dim=-1) @ v\n\n# Same thing, much faster:\n# torch.nn.functional.scaled_dot_product_attention(q, k, v, is_causal=True)` },
        { label: 'Transformer block', language: 'python', code: `class Block(nn.Module):\n    def __init__(self, dim, heads):\n        super().__init__()\n        self.norm1, self.norm2 = nn.LayerNorm(dim), nn.LayerNorm(dim)\n        self.attn = nn.MultiheadAttention(dim, heads, batch_first=True)\n        self.mlp = nn.Sequential(nn.Linear(dim, 4 * dim), nn.GELU(), nn.Linear(4 * dim, dim))\n\n    def forward(self, x):\n        h = self.norm1(x)\n        x = x + self.attn(h, h, h, need_weights=False)[0]   # residual connections\n        return x + self.mlp(self.norm2(x))` },
      ]
    },
    {
      title: 'Regularization & Speed',
      items: [
        { label: 'Fight overfitting', language: 'python', code: `nn.Dropout(0.1)                                      # off in model.eval()\ntorch.optim.AdamW(model.parameters(), lr=3e-4, weight_decay=0.01)\nnn.CrossEntropyLoss(label_smoothing=0.1)\n\nfrom torchvision import transforms as T\ntrain_tf = T.Compose([T.RandomResizedCrop(224), T.RandomHorizontalFlip(), T.ToTensor()])\n# Also: more data, early stopping, a smaller model` },
        { label: 'Mixed precision and compile', language: 'python', code: `model = torch.compile(model)\nscaler = torch.amp.GradScaler("cuda")\n\nfor x, y in loader:\n    optimizer.zero_grad(set_to_none=True)\n    with torch.autocast("cuda", dtype=torch.float16):\n        loss = loss_fn(model(x), y)\n    scaler.scale(loss).backward()\n    scaler.step(optimizer)\n    scaler.update()` },
        { label: 'Out of memory?', language: 'text', code: `1. Smaller batch, with gradient accumulation to compensate\n2. Mixed precision\n3. Gradient checkpointing (slower, less memory)\n4. torch.no_grad() during evaluation\n5. Log loss.item(), not loss: keeping the tensor keeps its graph` },
      ]
    },
  ]
}

export default deepLearning
