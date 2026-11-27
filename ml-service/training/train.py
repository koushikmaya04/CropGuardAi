"""Training script for EfficientNetB3 on PlantVillage dataset.

USAGE:
    python training/train.py --dataset_path /path/to/PlantVillage --epochs 30

Dataset structure expected:
    PlantVillage/
        Apple___Apple_scab/
            image1.jpg ...
        Apple___Black_rot/
        ... (38 class folders)
"""

import argparse
import os
import sys
import matplotlib
matplotlib.use("Agg")
import matplotlib.pyplot as plt


def parse_args():
    """Parse command line arguments."""
    parser = argparse.ArgumentParser(
        description="Train EfficientNetB3 for PlantVillage Crop Disease Classification"
    )
    parser.add_argument(
        "--dataset_path",
        type=str,
        required=True,
        help="Path to PlantVillage root directory containing 38 class subdirectories",
    )
    parser.add_argument(
        "--epochs",
        type=int,
        default=30,
        help="Total number of training epochs (default: 30)",
    )
    parser.add_argument(
        "--batch_size",
        type=int,
        default=32,
        help="Batch size for training and validation (default: 32)",
    )
    parser.add_argument(
        "--output_dir",
        type=str,
        default=os.path.join(os.path.dirname(os.path.dirname(os.path.abspath(__file__))), "models"),
        help="Directory where trained model and training history plot will be saved",
    )
    parser.add_argument(
        "--input_size",
        type=int,
        default=224,
        help="Input image height and width (default: 224)",
    )
    return parser.parse_args()


def build_model(input_shape=(224, 224, 3), num_classes=38):
    """Construct transfer learning architecture with EfficientNetB3 backbone."""
    import tensorflow as tf
    from tensorflow.keras.applications import EfficientNetB3
    from tensorflow.keras import layers, models

    base_model = EfficientNetB3(
        weights="imagenet",
        include_top=False,
        input_shape=input_shape,
    )
    base_model.trainable = False

    model = models.Sequential([
        base_model,
        layers.GlobalAveragePooling2D(name="global_avg_pool"),
        layers.BatchNormalization(name="batch_norm"),
        layers.Dense(512, activation="relu", name="dense_512"),
        layers.Dropout(0.3, name="dropout_1"),
        layers.Dense(256, activation="relu", name="dense_256"),
        layers.Dropout(0.3, name="dropout_2"),
        layers.Dense(num_classes, activation="softmax", name="output_classes"),
    ], name="EfficientNetB3_PlantVillage")

    return model, base_model


def plot_and_save_history(history_combined, output_path):
    """Plot accuracy and loss curves for train and validation sets across all epochs."""
    epochs_range = range(1, len(history_combined["accuracy"]) + 1)

    fig, axes = plt.subplots(1, 2, figsize=(14, 5))

    # Accuracy Plot
    axes[0].plot(epochs_range, history_combined["accuracy"], label="Training Accuracy", color="#2563eb", linewidth=2)
    axes[0].plot(epochs_range, history_combined["val_accuracy"], label="Validation Accuracy", color="#16a34a", linewidth=2)
    axes[0].set_title("Training & Validation Accuracy", fontsize=14, fontweight="bold")
    axes[0].set_xlabel("Epochs", fontsize=12)
    axes[0].set_ylabel("Accuracy", fontsize=12)
    axes[0].grid(True, linestyle="--", alpha=0.6)
    axes[0].legend(loc="lower right")

    # Loss Plot
    axes[1].plot(epochs_range, history_combined["loss"], label="Training Loss", color="#dc2626", linewidth=2)
    axes[1].plot(epochs_range, history_combined["val_loss"], label="Validation Loss", color="#ea580c", linewidth=2)
    axes[1].set_title("Training & Validation Loss", fontsize=14, fontweight="bold")
    axes[1].set_xlabel("Epochs", fontsize=12)
    axes[1].set_ylabel("Cross Entropy Loss", fontsize=12)
    axes[1].grid(True, linestyle="--", alpha=0.6)
    axes[1].legend(loc="upper right")

    plt.tight_layout()
    plt.savefig(output_path, dpi=300)
    plt.close()
    print(f"[INFO] Training history plot successfully saved to: {output_path}")


def main():
    args = parse_args()

    if not os.path.exists(args.dataset_path):
        print(f"[ERROR] Dataset path does not exist: {args.dataset_path}")
        sys.exit(1)

    os.makedirs(args.output_dir, exist_ok=True)
    model_save_path = os.path.join(args.output_dir, "efficientnetb3_plantvillage.h5")
    plot_save_path = os.path.join(args.output_dir, "training_history.png")

    print(f"=== Starting EfficientNetB3 Training ===")
    print(f"Dataset path: {args.dataset_path}")
    print(f"Total Epochs: {args.epochs}")
    print(f"Batch Size:   {args.batch_size}")
    print(f"Output Dir:   {args.output_dir}")

    import tensorflow as tf
    from tensorflow.keras.preprocessing.image import ImageDataGenerator
    from tensorflow.keras.callbacks import EarlyStopping, ModelCheckpoint, ReduceLROnPlateau

    # Data Augmentation Generators
    train_datagen = ImageDataGenerator(
        rescale=1.0 / 255.0,
        rotation_range=30,
        width_shift_range=0.2,
        height_shift_range=0.2,
        zoom_range=0.2,
        horizontal_flip=True,
        brightness_range=[0.7, 1.3],
        validation_split=0.2,
    )

    val_datagen = ImageDataGenerator(
        rescale=1.0 / 255.0,
        validation_split=0.2,
    )

    print("\n[INFO] Loading training dataset...")
    train_generator = train_datagen.flow_from_directory(
        args.dataset_path,
        target_size=(args.input_size, args.input_size),
        batch_size=args.batch_size,
        class_mode="categorical",
        subset="training",
        shuffle=True,
    )

    print("[INFO] Loading validation dataset...")
    val_generator = val_datagen.flow_from_directory(
        args.dataset_path,
        target_size=(args.input_size, args.input_size),
        batch_size=args.batch_size,
        class_mode="categorical",
        subset="validation",
        shuffle=False,
    )

    num_classes = train_generator.num_classes
    print(f"[INFO] Discovered {num_classes} classes.")
    if num_classes != 38:
        print(f"[WARNING] Expected 38 classes, but found {num_classes}. Continuing with discovered classes.")

    # Build model
    model, base_model = build_model(
        input_shape=(args.input_size, args.input_size, 3),
        num_classes=num_classes,
    )
    model.summary()

    # Callbacks
    checkpoint = ModelCheckpoint(
        filepath=model_save_path,
        monitor="val_accuracy",
        mode="max",
        save_best_only=True,
        verbose=1,
    )
    early_stop = EarlyStopping(
        monitor="val_loss",
        patience=5,
        restore_best_weights=True,
        verbose=1,
    )
    lr_scheduler = ReduceLROnPlateau(
        monitor="val_loss",
        factor=0.2,
        patience=3,
        min_lr=1e-6,
        verbose=1,
    )

    history_combined = {
        "accuracy": [],
        "val_accuracy": [],
        "loss": [],
        "val_loss": [],
    }

    # =========================================================================
    # Phase 1: Train top layers with frozen backbone (5 epochs, lr=1e-3)
    # =========================================================================
    phase1_epochs = min(5, args.epochs)
    print(f"\n==========================================")
    print(f" Phase 1: Training Classification Head ({phase1_epochs} epochs)")
    print(f" Backbone is frozen; Learning Rate = 1e-3")
    print(f"==========================================")

    model.compile(
        optimizer=tf.keras.optimizers.Adam(learning_rate=1e-3),
        loss="categorical_crossentropy",
        metrics=["accuracy"],
    )

    hist_phase1 = model.fit(
        train_generator,
        validation_data=val_generator,
        epochs=phase1_epochs,
        callbacks=[checkpoint, lr_scheduler],
    )

    for k in history_combined:
        history_combined[k].extend(hist_phase1.history.get(k, []))

    # =========================================================================
    # Phase 2: Fine-tune last 30 layers (remaining epochs, lr=1e-4)
    # =========================================================================
    phase2_epochs = args.epochs - phase1_epochs
    if phase2_epochs > 0:
        print(f"\n==========================================")
        print(f" Phase 2: Fine-Tuning EfficientNetB3 ({phase2_epochs} epochs)")
        print(f" Unfreezing top 30 layers; Learning Rate = 1e-4")
        print(f"==========================================")

        base_model.trainable = True
        for layer in base_model.layers[:-30]:
            layer.trainable = False

        model.compile(
            optimizer=tf.keras.optimizers.Adam(learning_rate=1e-4),
            loss="categorical_crossentropy",
            metrics=["accuracy"],
        )

        hist_phase2 = model.fit(
            train_generator,
            validation_data=val_generator,
            epochs=args.epochs,
            initial_epoch=phase1_epochs,
            callbacks=[checkpoint, early_stop, lr_scheduler],
        )

        for k in history_combined:
            history_combined[k].extend(hist_phase2.history.get(k, []))

    # Ensure model is saved if checkpoint wasn't triggered
    if not os.path.exists(model_save_path):
        model.save(model_save_path)
        print(f"[INFO] Saved final model to: {model_save_path}")

    # Plot & save learning curves
    plot_and_save_history(history_combined, plot_save_path)

    # Final evaluation on validation set
    print("\n[INFO] Evaluating model on validation set...")
    val_loss, val_acc = model.evaluate(val_generator, verbose=1)
    print(f"\n==========================================")
    print(f" Training Complete!")
    print(f" Final Validation Loss:     {val_loss:.4f}")
    print(f" Final Validation Accuracy: {val_acc * 100:.2f}%")
    print(f" Model saved to:            {model_save_path}")
    print(f" Learning curves saved to:  {plot_save_path}")
    print(f"==========================================")


if __name__ == "__main__":
    main()
