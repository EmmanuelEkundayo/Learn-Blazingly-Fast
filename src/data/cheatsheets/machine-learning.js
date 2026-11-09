const machineLearning = {
  id: 'machine-learning',
  title: 'Machine Learning',
  color: 'violet',
  category: 'AI & ML',
  description: 'Classical ML with scikit-learn: workflow, preprocessing, model choice, validation, and metrics',
  sections: [
    {
      title: 'The Workflow',
      items: [
        { label: 'Split before anything else', language: 'python', code: `from sklearn.model_selection import train_test_split

X_train, X_test, y_train, y_test = train_test_split(
    X, y, test_size=0.2, random_state=42, stratify=y
)`, note: 'stratify=y keeps class proportions equal in both splits. Never look at the test set until the end' },
        { label: 'fit / predict', language: 'python', code: `from sklearn.linear_model import LogisticRegression

model = LogisticRegression(max_iter=1000)
model.fit(X_train, y_train)          # learn parameters
preds = model.predict(X_test)        # class labels
probs = model.predict_proba(X_test)  # class probabilities
model.score(X_test, y_test)          # accuracy (R² for regressors)`, note: 'Every estimator shares this API, so swapping models is a one-line change' },
        { label: 'Pipelines', language: 'python', code: `from sklearn.pipeline import make_pipeline
from sklearn.preprocessing import StandardScaler

pipe = make_pipeline(StandardScaler(), LogisticRegression())
pipe.fit(X_train, y_train)
pipe.predict(X_test)`, note: 'A pipeline fits preprocessing on training folds only, which prevents leakage during cross-validation' },
        { label: 'Steps in order', language: 'text', code: `1. Define the target and the metric that matters
2. Split train / validation / test
3. Baseline (majority class, mean, simple linear model)
4. Preprocess + feature engineering (inside a pipeline)
5. Try a few model families, cross-validate
6. Tune the best one
7. Evaluate once on the test set
8. Error analysis: look at the worst predictions` },
      ]
    },
    {
      title: 'Choosing a Model',
      items: [
        { label: 'Quick guide', language: 'text', code: `Tabular, want strong default   -> gradient boosting (HistGradientBoosting, XGBoost, LightGBM)
Need interpretability          -> linear / logistic regression, shallow decision tree
Small data, many features      -> regularized linear model, SVM
Non-linear, little tuning      -> random forest
Distance / similarity based    -> k-nearest neighbors (scale features first)
Text (bag of words)            -> logistic regression or naive Bayes on TF-IDF
Images, audio, raw text        -> deep learning`, note: 'On tabular data, tree ensembles usually beat neural nets for the effort spent' },
        { label: 'Tree ensembles', language: 'python', code: `from sklearn.ensemble import RandomForestClassifier, HistGradientBoostingClassifier

rf = RandomForestClassifier(n_estimators=300, n_jobs=-1)
gb = HistGradientBoostingClassifier(learning_rate=0.1, max_iter=300)`, note: 'Random forest = bagging (average many deep trees). Boosting = add shallow trees that fix previous errors' },
        { label: 'Scale-sensitive models', language: 'text', code: `Need feature scaling:   linear/logistic (with regularization), SVM, KNN, PCA, k-means, neural nets
Don't need scaling:     decision trees, random forest, gradient boosting`, note: 'Trees split on thresholds, so the unit of a feature does not matter' },
      ]
    },
    {
      title: 'Preprocessing',
      items: [
        { label: 'Mixed column types', language: 'python', code: `from sklearn.compose import ColumnTransformer
from sklearn.preprocessing import OneHotEncoder, StandardScaler
from sklearn.impute import SimpleImputer
from sklearn.pipeline import make_pipeline

num = make_pipeline(SimpleImputer(strategy='median'), StandardScaler())
cat = make_pipeline(SimpleImputer(strategy='most_frequent'),
                    OneHotEncoder(handle_unknown='ignore'))

prep = ColumnTransformer([
    ('num', num, ['age', 'income']),
    ('cat', cat, ['city', 'plan']),
])
model = make_pipeline(prep, LogisticRegression(max_iter=1000))`, note: "handle_unknown='ignore' stops the model crashing on categories it never saw in training" },
        { label: 'Scalers', language: 'text', code: `StandardScaler   -> mean 0, std 1 (default choice)
MinMaxScaler     -> squeeze into [0, 1] (sensitive to outliers)
RobustScaler     -> uses median and IQR (outlier-resistant)` },
        { label: 'Feature ideas', language: 'text', code: `Dates      -> day of week, month, hour, "days since X"
Counts     -> log1p to tame long tails
Ratios     -> price per sqft, clicks per visit
Text       -> TF-IDF, length, keyword flags
Groups     -> per-user mean/count (compute on train only!)` },
      ]
    },
    {
      title: 'Validation & Tuning',
      items: [
        { label: 'Cross-validation', language: 'python', code: `from sklearn.model_selection import cross_val_score, StratifiedKFold

cv = StratifiedKFold(n_splits=5, shuffle=True, random_state=42)
scores = cross_val_score(pipe, X_train, y_train, cv=cv, scoring='f1')
print(scores.mean(), scores.std())`, note: 'Report the mean and the spread. A high std means the estimate is unreliable' },
        { label: 'Grid / random search', language: 'python', code: `from sklearn.model_selection import GridSearchCV

params = {'logisticregression__C': [0.01, 0.1, 1, 10]}
search = GridSearchCV(pipe, params, cv=5, scoring='roc_auc', n_jobs=-1)
search.fit(X_train, y_train)
search.best_params_, search.best_score_
best = search.best_estimator_`, note: 'Pipeline params are named <step>__<param>; make_pipeline names steps after the lowercased class' },
        { label: 'Which CV splitter', language: 'text', code: `Classification         -> StratifiedKFold
Rows grouped by user   -> GroupKFold (same user never in train and val)
Time series            -> TimeSeriesSplit (train on past, validate on future)` },
      ]
    },
    {
      title: 'Classification Metrics',
      items: [
        { label: 'Confusion matrix', language: 'text', code: `                 Predicted +   Predicted -
Actual +            TP            FN
Actual -            FP            TN

Accuracy   = (TP + TN) / total
Precision  = TP / (TP + FP)    "of the ones I flagged, how many were right"
Recall     = TP / (TP + FN)    "of the real positives, how many did I catch"
F1         = 2 · P · R / (P + R)`, note: 'With 99% negatives, predicting "negative" always gives 99% accuracy. Use precision/recall instead' },
        { label: 'In code', language: 'python', code: `from sklearn.metrics import classification_report, confusion_matrix, roc_auc_score

print(classification_report(y_test, preds))
confusion_matrix(y_test, preds)
roc_auc_score(y_test, probs[:, 1])`, note: 'ROC AUC needs probabilities or scores, not hard labels' },
        { label: 'Picking a metric', language: 'text', code: `Missing a positive is costly (fraud, disease)  -> recall
False alarms are costly (spam filter)          -> precision
Balanced trade-off                              -> F1
Ranking quality, threshold-free                 -> ROC AUC
Heavy class imbalance                           -> PR AUC (average_precision_score)` },
        { label: 'Moving the threshold', language: 'python', code: `threshold = 0.3                         # default is 0.5
preds = (probs[:, 1] >= threshold).astype(int)`, note: 'Lower threshold -> higher recall, lower precision. Choose it on validation data' },
      ]
    },
    {
      title: 'Regression Metrics',
      items: [
        { label: 'Formulas', language: 'text', code: `MAE   = mean(|y - ŷ|)          same units as y, robust to outliers
MSE   = mean((y - ŷ)²)         punishes big errors
RMSE  = √MSE                   same units as y
R²    = 1 - SS_res / SS_tot    1 = perfect, 0 = predicting the mean, can go negative` },
        { label: 'In code', language: 'python', code: `from sklearn.metrics import mean_absolute_error, mean_squared_error, r2_score

mae  = mean_absolute_error(y_test, preds)
rmse = mean_squared_error(y_test, preds) ** 0.5
r2   = r2_score(y_test, preds)` },
      ]
    },
    {
      title: 'Overfitting & Regularization',
      items: [
        { label: 'Diagnose', language: 'text', code: `Train good, validation bad  -> high variance (overfitting)
   fix: more data, simpler model, regularization, fewer features
Both bad                    -> high bias (underfitting)
   fix: more features, more complex model, less regularization
Both good, test bad         -> leakage or distribution shift` },
        { label: 'Regularized linear models', language: 'python', code: `from sklearn.linear_model import Ridge, Lasso, ElasticNet

Ridge(alpha=1.0)                 # L2: shrinks all weights
Lasso(alpha=0.1)                 # L1: drives some weights to exactly 0
ElasticNet(alpha=0.1, l1_ratio=0.5)
LogisticRegression(C=1.0)        # C = 1/strength: smaller C, stronger penalty`, note: 'Lasso doubles as feature selection because unhelpful weights become zero' },
        { label: 'Class imbalance', language: 'python', code: `LogisticRegression(class_weight='balanced')
RandomForestClassifier(class_weight='balanced')`, note: 'Reweighting is usually enough. Resampling (SMOTE) belongs inside the CV pipeline if used' },
      ]
    },
    {
      title: 'Unsupervised Learning',
      items: [
        { label: 'Clustering', language: 'python', code: `from sklearn.cluster import KMeans, DBSCAN

km = KMeans(n_clusters=4, n_init='auto', random_state=42)
labels = km.fit_predict(X_scaled)
km.inertia_                      # within-cluster sum of squares (elbow plot)

db = DBSCAN(eps=0.5, min_samples=5)
labels = db.fit_predict(X_scaled) # -1 marks noise points`, note: 'k-means assumes round, similar-sized clusters. DBSCAN finds arbitrary shapes and outliers' },
        { label: 'Dimensionality reduction', language: 'python', code: `from sklearn.decomposition import PCA

pca = PCA(n_components=0.95)     # keep enough components for 95% of variance
X_reduced = pca.fit_transform(X_scaled)
pca.explained_variance_ratio_`, note: 'Scale first: PCA follows variance, so large-unit features dominate otherwise' },
      ]
    },
    {
      title: 'Gotchas',
      items: [
        { label: 'Data leakage', language: 'text', code: `Fitting a scaler/imputer on all data before splitting
Features that are only known after the outcome (e.g. "refund_issued")
Same user/patient in both train and test
Shuffling time series
Tuning hyperparameters on the test set`, note: 'If a score looks too good to be true, look for leakage first' },
        { label: 'Reproducibility', language: 'python', code: `random_state=42      # on splits, models, and CV splitters
import joblib
joblib.dump(pipe, 'model.joblib')   # save the whole pipeline, not just the model
pipe = joblib.load('model.joblib')` },
      ]
    },
  ]
}

export default machineLearning
