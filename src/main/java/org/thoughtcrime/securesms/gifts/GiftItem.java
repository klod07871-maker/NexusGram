package org.thoughtcrime.securesms.gifts;

import androidx.annotation.NonNull;
import androidx.annotation.Nullable;

/** Immutable catalog entry for an app-level digital gift. */
public final class GiftItem {
  @NonNull public final String id;
  @NonNull public final String name;
  @NonNull public final String emoji;
  @NonNull public final String rarity;
  public final int testStarCost;
  public final boolean collectible;

  public GiftItem(
      @NonNull String id,
      @NonNull String name,
      @NonNull String emoji,
      @NonNull String rarity,
      int testStarCost,
      boolean collectible) {
    if (id.trim().isEmpty() || name.trim().isEmpty()) {
      throw new IllegalArgumentException("Gift id and name must not be empty");
    }
    if (testStarCost < 0) throw new IllegalArgumentException("Gift cost cannot be negative");
    this.id = id;
    this.name = name;
    this.emoji = emoji;
    this.rarity = rarity;
    this.testStarCost = testStarCost;
    this.collectible = collectible;
  }
}
