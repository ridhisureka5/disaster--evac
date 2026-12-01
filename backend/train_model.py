import joblib
import numpy as np
from sklearn.ensemble import RandomForestRegressor
from sklearn.pipeline import Pipeline
from sklearn.preprocessing import StandardScaler


def build_model():
    rng = np.random.default_rng(42)
    rows = 12_000

    magnitude = rng.uniform(0.5, 9.5, rows)
    fatalities = rng.uniform(0, 100_000, rows)
    economic_loss = rng.uniform(0, 10_000, rows)

    log_fatalities = np.log1p(fatalities)
    log_economic_loss = np.log1p(economic_loss)

    score = (
        4.2 * magnitude
        + 7.5 * log_fatalities
        + 5.2 * log_economic_loss
        + 0.9 * np.sqrt(magnitude * log_fatalities)
        + rng.normal(0, 2.5, rows)
    )
    score = np.clip(score, 0, 100)

    features = np.column_stack((magnitude, fatalities, economic_loss))
    model = Pipeline(
        [
            ("scaler", StandardScaler()),
            (
                "regressor",
                RandomForestRegressor(
                    n_estimators=180,
                    max_depth=16,
                    random_state=42,
                    n_jobs=-1,
                ),
            ),
        ]
    )
    model.fit(features, score)
    return model


if __name__ == "__main__":
    trained_model = build_model()
    joblib.dump(trained_model, "disaster_model.joblib")
    print("Saved disaster_model.joblib")
