const mlMath = {
  id: 'ml-math',
  title: 'Math for ML',
  color: 'amber',
  category: 'AI & ML',
  description: 'The linear algebra, calculus, probability, statistics, and information theory behind ML',
  sections: [
    {
      title: 'Linear Algebra',
      items: [
        { label: 'Vectors', language: 'text', code: `Dot product   a · b = Σ aᵢbᵢ = |a| |b| cos θ
L2 norm       |a| = √(Σ aᵢ²)
L1 norm       |a|₁ = Σ |aᵢ|
Cosine sim    (a · b) / (|a| |b|)      1 same direction, 0 orthogonal, -1 opposite
Unit vector   a / |a|`, note: 'a · b = 0 means the vectors are orthogonal (perpendicular)' },
        { label: 'Matrix shapes', language: 'text', code: `(m × n) @ (n × p) = (m × p)      inner dimensions must match
Linear layer: X (batch × in) @ W (in × out) + b (out) -> (batch × out)

(AB)ᵀ = BᵀAᵀ
(AB)⁻¹ = B⁻¹A⁻¹
AB ≠ BA in general`, note: 'When a shape error appears, write the shapes down and check the inner dimensions' },
        { label: 'Key ideas', language: 'text', code: `Identity I        AI = IA = A
Inverse A⁻¹       AA⁻¹ = I (only square, full-rank matrices)
Rank              number of independent rows/columns
Determinant 0     matrix squashes space; not invertible
Eigenvector       Av = λv  (direction A only stretches, by λ)
SVD               A = UΣVᵀ  (any matrix; basis of PCA and low-rank approximations)` },
      ]
    },
    {
      title: 'Calculus',
      items: [
        { label: 'Derivatives to know', language: 'text', code: `d/dx xⁿ        = n xⁿ⁻¹
d/dx eˣ        = eˣ
d/dx ln x      = 1 / x
sigmoid σ(x)   σ'(x) = σ(x)(1 - σ(x))
tanh(x)        1 - tanh²(x)
ReLU(x)        1 if x > 0 else 0
x²  (MSE)      2x` },
        { label: 'Chain rule', language: 'text', code: `y = f(g(x))   ->   dy/dx = f'(g(x)) · g'(x)

Backprop is the chain rule applied layer by layer, from the
loss back to each weight:
∂L/∂w = ∂L/∂ŷ · ∂ŷ/∂z · ∂z/∂w`, note: 'Sigmoid derivatives are at most 0.25, so multiplying many of them makes gradients vanish' },
        { label: 'Gradient descent', language: 'text', code: `Gradient ∇f    vector of partial derivatives; points uphill
Update         w ← w - η ∇L(w)        η = learning rate

η too small -> slow;  η too large -> overshoots or diverges
Convex loss -> any local minimum is the global minimum` },
      ]
    },
    {
      title: 'Probability',
      items: [
        { label: 'Rules', language: 'text', code: `Complement     P(not A) = 1 - P(A)
Sum rule       P(A or B) = P(A) + P(B) - P(A and B)
Product rule   P(A and B) = P(A | B) P(B)
Independent    P(A and B) = P(A) P(B)
Bayes          P(A | B) = P(B | A) P(A) / P(B)` },
        { label: 'Bayes, worked example', language: 'text', code: `Disease prevalence 1%, test sensitivity 99%, false-positive rate 5%.
P(sick | positive) = 0.99 · 0.01 / (0.99 · 0.01 + 0.05 · 0.99)
                   = 0.0099 / 0.0594 ≈ 0.17`, note: 'Base rates dominate: a positive result here still means only ~17% chance of disease' },
        { label: 'Expectation & variance', language: 'text', code: `E[X] = Σ x P(x)
Var(X) = E[(X - E[X])²] = E[X²] - E[X]²
E[aX + b] = a E[X] + b
Var(aX + b) = a² Var(X)
Var(X + Y) = Var(X) + Var(Y) + 2 Cov(X, Y)
Std dev σ = √Var(X)` },
      ]
    },
    {
      title: 'Distributions',
      items: [
        { label: 'Mean and variance', language: 'text', code: `Distribution     Models                         Mean        Variance
Bernoulli(p)     one yes/no trial               p           p(1 - p)
Binomial(n, p)   # successes in n trials        np          np(1 - p)
Poisson(λ)       # events in an interval        λ           λ
Uniform(a, b)    equally likely in [a, b]       (a + b)/2   (b - a)²/12
Normal(μ, σ²)    sums of many small effects     μ           σ²
Exponential(λ)   waiting time between events    1/λ         1/λ²` },
        { label: 'Normal distribution', language: 'text', code: `68% of values within 1σ of the mean
95% within ~2σ (1.96σ exactly)
99.7% within 3σ

z-score  z = (x - μ) / σ`, note: 'Central limit theorem: the mean of many independent samples is approximately normal' },
      ]
    },
    {
      title: 'Statistics',
      items: [
        { label: 'Describing data', language: 'text', code: `Mean      sensitive to outliers
Median    robust to outliers
Std dev   typical distance from the mean
IQR       Q3 - Q1; outliers often defined as beyond 1.5 · IQR
Correlation r in [-1, 1]; measures linear relationship only` },
        { label: 'Estimating', language: 'text', code: `Standard error    SE = σ / √n
95% CI            mean ± 1.96 · SE
Halving SE needs 4x the data`, note: 'Correlation is not causation; a confounder can drive both variables' },
        { label: 'Hypothesis testing', language: 'text', code: `H₀            "no effect" assumption
p-value       P(data at least this extreme | H₀ true)
p < α (0.05)  reject H₀
Type I        false positive (reject a true H₀), rate α
Type II       false negative (miss a real effect), rate β
Power         1 - β; grows with sample size and effect size`, note: 'A p-value is not the probability that H₀ is true. Testing many hypotheses inflates false positives' },
      ]
    },
    {
      title: 'Information Theory',
      items: [
        { label: 'Entropy family', language: 'text', code: `Entropy         H(P) = -Σ p log p            uncertainty of P
Cross-entropy   H(P, Q) = -Σ p log q         cost of coding P with Q
KL divergence   KL(P ‖ Q) = Σ p log(p / q)   ≥ 0, zero only when P = Q
Relationship    H(P, Q) = H(P) + KL(P ‖ Q)`, note: 'Minimizing cross-entropy loss is the same as minimizing KL from the true labels to the predictions' },
        { label: 'Intuition', language: 'text', code: `Fair coin            H = 1 bit (log base 2)
Always-heads coin    H = 0
KL is not symmetric: KL(P ‖ Q) ≠ KL(Q ‖ P)` },
      ]
    },
    {
      title: 'Where Each Shows Up',
      items: [
        { label: 'Map', language: 'text', code: `Linear algebra     layers, embeddings, attention (QKᵀ), PCA
Calculus           backprop, optimizers
Probability        classifiers output P(y | x), naive Bayes, sampling
Statistics         A/B tests, confidence in metrics, CV variance
Information theory cross-entropy loss, KL in VAEs and RLHF, decision-tree splits` },
      ]
    },
    {
      title: 'Matrix Tools',
      items: [
        { label: 'Norms and similarity', language: 'text', code: `L1 norm      |x₁| + |x₂| + …            pushes weights to exactly 0\nL2 norm      √(x₁² + x₂² + …)           shrinks weights smoothly\nCosine       a·b / (‖a‖ ‖b‖)            1 same direction, 0 unrelated, -1 opposite\nEuclidean    ‖a - b‖                    affected by length, so scale features` },
        { label: 'Eigenvalues and SVD', language: 'text', code: `A v = λ v          v keeps its direction, only stretched by λ\nA = U Σ Vᵀ         every matrix is rotate, stretch, rotate\nRank               number of non-zero singular values\nPCA                eigenvectors of the covariance matrix, largest λ first\nLow-rank copy      keep the top k singular values: compression, LoRA, recommenders` },
        { label: 'In NumPy', language: 'python', code: `import numpy as np\n\nA = np.array([[2.0, 1.0], [1.0, 3.0]])\nnp.linalg.eigh(A)                 # symmetric matrices\nnp.linalg.svd(A)\nnp.linalg.solve(A, [1.0, 2.0])    # better than inv(A) @ b\nnp.linalg.norm(A), np.linalg.det(A), np.linalg.matrix_rank(A)` },
      ]
    },
    {
      title: 'Multivariable Calculus',
      items: [
        { label: 'Gradient, Jacobian, Hessian', language: 'text', code: `Gradient ∇f    slope for every input      vector     points uphill\nJacobian       slopes for every output    m × n      chain rule = multiply Jacobians\nHessian        curvature                  n × n      all λ > 0: a minimum\n                                                     mixed signs: a saddle point` },
        { label: 'Gradients worth memorising', language: 'text', code: `f = wᵀx                    ∇w = x\nf = ‖Xw - y‖²              ∇w = 2Xᵀ(Xw - y)\nsigmoid σ(z)               σ' = σ(1 - σ)\ntanh(z)                    1 - tanh²(z)\nReLU                       1 if z > 0, else 0\nsoftmax + cross-entropy    ∂L/∂z = p - y` },
      ]
    },
    {
      title: 'Core Formulas',
      items: [
        { label: 'Model equations', language: 'text', code: `Linear regression      ŷ = Xw;  w = (XᵀX)⁻¹Xᵀy\nLogistic regression    p = 1 / (1 + e^(-wᵀx))\nSoftmax                pᵢ = e^(zᵢ) / Σ e^(zⱼ)\nAttention              softmax(QKᵀ / √d) V\nRidge / Lasso          loss + λ‖w‖² / loss + λ‖w‖₁\nBias-variance          error = bias² + variance + noise` },
        { label: 'Losses', language: 'text', code: `MSE             mean (y - ŷ)²                          = Gaussian noise\nMAE             mean |y - ŷ|                           ignores outliers better\nCross-entropy   -Σ y log p                             = maximum likelihood\nHinge           max(0, 1 - y·ŷ)                        SVM, y is ±1\nKL              Σ p log(p / q)                         not symmetric` },
        { label: 'Numerical safety', language: 'text', code: `Add logs instead of multiplying many probabilities\nCompute softmax as e^(z - max z) so it cannot overflow\nAdd a small ε before dividing or taking a log\nUse the library's combined "from logits" loss` },
      ]
    },
  ]
}

export default mlMath
