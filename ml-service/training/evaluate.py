"""Model evaluation and benchmarking script for PlantVillage classifier.

Computes accuracy, precision, recall, F1 score, generates classification reports,
and plots a comprehensive confusion matrix heatmap.

USAGE:
    python training/evaluate.py --dataset_path /path/to/PlantVillage --model_path models/efficientnetb3_plantvillage.h5
"""

import argparse
import os
import sys
import numpy as np
import pandas as pd
import matplotlib
matplotlib.use("Agg")
import matplotlib.pyplot as plt
import seaborn as sns
from sklearn.metrics import (
    accuracy_score,
    precision_score,
    recall_score,
    f1_score,
    classification_report,
    confusion_matrix,
)


def parse_args():
    """Parse command line arguments."""
    parser = argparse.ArgumentParser(
        description="Evaluate trained EfficientNetB3 on PlantVillage dataset"
    )
    parser.add_argument(
        "--dataset_path",
        type=str,
        required=True,
        help="Path to evaluation dataset directory (containing class subfolders)",
    )
    parser.add_argument(
        "--model_path",
        type=str,
        default=os.path.join(
            os.path.dirname(os.path.dirname(os.path.abspath(__file__))),
            "models",
            "efficientnetb3_plantvillage.h5",
        ),
        help="Path to trained .h5 model file",
    )
    parser.add_argument(
        "--output_dir",
        type=str,
        default=os.path.join(
            os.path.dirname(os.path.dirname(os.path.abspath(__file__))),
            "models",
        ),
        help="Directory to save evaluation reports and confusion matrix plots",
    )
    parser.add_argument(
        "--batch_size",
        type=int,
        default=32,
        help="Batch size for evaluation",
    )
    parser.add_argument(
        "--input_size",
        type=int,
        default=224,
        help="Model input image dimension (default: 224)",
    )
    return parser.parse_args()


def plot_confusion_matrix(cm, class_names, output_path):
    """Plot and save confusion matrix heatmap."""
    plt.figure(figsize=(24, 20))
    sns.set_theme(style="white")

    ax = sns.heatmap(
        cm,
        annot=True,
        fmt="d",
        cmap="YlGnBu",
        xticklabels=class_names,
        yticklabels=class_names,
        cbar_kws={"label": "Sample Count"},
        linewidths=0.5,
    )
    plt.title("PlantVillage 38-Class Confusion Matrix", fontsize=18, fontweight="bold", pad=20)
    plt.xlabel("Predicted Class", fontsize=14, labelpad=15)
    plt.ylabel("True Class", fontsize=14, labelpad=15)
    plt.xticks(rotation=90, fontsize=8)
    plt.yticks(rotation=0, fontsize=8)
    plt.tight_layout()

    plt.savefig(output_path, dpi=300)
    plt.close()
    print(f"[INFO] Confusion matrix heatmap saved to: {output_path}")


def main():
    args = parse_args()

    if not os.path.exists(args.model_path):
        print(f"[ERROR] Model file not found at: {args.model_path}")
        sys.exit(1)

    if not os.path.exists(args.dataset_path):
        print(f"[ERROR] Dataset directory not found at: {args.dataset_path}")
        sys.exit(1)

    os.makedirs(args.output_dir, exist_ok=True)

    print(f"=== Starting Model Evaluation ===")
    print(f"Model path:    {args.model_path}")
    print(f"Dataset path:  {args.dataset_path}")
    print(f"Output dir:    {args.output_dir}")

    import tensorflow as tf
    from tensorflow.keras.preprocessing.image import ImageDataGenerator

    print(f"\n[INFO] Loading trained model...")
    model = tf.keras.models.load_model(args.model_path)
    print(f"[INFO] Model loaded successfully.")

    test_datagen = ImageDataGenerator(rescale=1.0 / 255.0)

    print(f"[INFO] Loading dataset from directory...")
    test_generator = test_datagen.flow_from_directory(
        args.dataset_path,
        target_size=(args.input_size, args.input_size),
        batch_size=args.batch_size,
        class_mode="categorical",
        shuffle=False,
    )

    class_names = list(test_generator.class_indices.keys())
    total_samples = test_generator.samples
    print(f"[INFO] Found {total_samples} samples across {len(class_names)} classes.")

    print("\n[INFO] Running inference on dataset...")
    y_prob = model.predict(test_generator, verbose=1)
    y_pred = np.argmax(y_prob, axis=1)
    y_true = test_generator.classes

    # Compute overall classification metrics
    accuracy = accuracy_score(y_true, y_pred)
    precision_macro = precision_score(y_true, y_pred, average="macro", zero_division=0)
    precision_weighted = precision_score(y_true, y_pred, average="weighted", zero_division=0)
    recall_macro = recall_score(y_true, y_pred, average="macro", zero_division=0)
    recall_weighted = recall_score(y_true, y_pred, average="weighted", zero_division=0)
    f1_macro = f1_score(y_true, y_pred, average="macro", zero_division=0)
    f1_weighted = f1_score(y_true, y_pred, average="weighted", zero_division=0)

    # Classification report
    report_dict = classification_report(
        y_true,
        y_pred,
        target_names=class_names,
        output_dict=True,
        zero_division=0,
    )
    report_str = classification_report(
        y_true,
        y_pred,
        target_names=class_names,
        zero_division=0,
    )

    # Save classification report as text and CSV
    report_text_path = os.path.join(args.output_dir, "classification_report.txt")
    with open(report_text_path, "w", encoding="utf-8") as f:
        f.write("=== PlantVillage Classification Report ===\n\n")
        f.write(report_str)
    print(f"[INFO] Detailed classification report saved to: {report_text_path}")

    report_df = pd.DataFrame(report_dict).transpose()
    report_csv_path = os.path.join(args.output_dir, "classification_report.csv")
    report_df.to_csv(report_csv_path)
    print(f"[INFO] Classification report CSV saved to: {report_csv_path}")

    # Confusion matrix
    cm = confusion_matrix(y_true, y_pred)
    cm_plot_path = os.path.join(args.output_dir, "confusion_matrix.png")
    plot_confusion_matrix(cm, class_names, cm_plot_path)

    # Print summary table
    summary_data = {
        "Metric": [
            "Overall Accuracy",
            "Macro Precision",
            "Weighted Precision",
            "Macro Recall",
            "Weighted Recall",
            "Macro F1-Score",
            "Weighted F1-Score",
        ],
        "Score": [
            f"{accuracy * 100:.2f}%",
            f"{precision_macro * 100:.2f}%",
            f"{precision_weighted * 100:.2f}%",
            f"{recall_macro * 100:.2f}%",
            f"{recall_weighted * 100:.2f}%",
            f"{f1_macro * 100:.2f}%",
            f"{f1_weighted * 100:.2f}%",
        ],
    }
    summary_df = pd.DataFrame(summary_data)

    print("\n" + "=" * 50)
    print("           MODEL BENCHMARK SUMMARY")
    print("=" * 50)
    print(summary_df.to_string(index=False))
    print("=" * 50)


if __name__ == "__main__":
    main()
