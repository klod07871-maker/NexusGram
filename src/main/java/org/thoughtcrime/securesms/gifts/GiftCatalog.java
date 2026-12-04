package org.thoughtcrime.securesms.gifts;

import androidx.annotation.NonNull;
import androidx.annotation.Nullable;
import java.util.Arrays;
import java.util.Collections;
import java.util.List;

/** Starter catalog. Items are app-level collectibles, not blockchain assets or Telegram gifts. */
public final class GiftCatalog {
  private static final List<GiftItem> ITEMS =
      Collections.unmodifiableList(
          Arrays.asList(
              new GiftItem("rose", "Роза", "🌹", "Обычный", 100, false),
              new GiftItem("heart", "Сердце", "💝", "Обычный", 250, false),
              new GiftItem("cake", "Торт", "🎂", "Редкий", 750, false),
              new GiftItem("trophy", "Трофей", "🏆", "Эпический", 2500, true),
              new GiftItem("crown", "Корона", "👑", "Легендарный", 5000, true)));

  private GiftCatalog() {}

  @NonNull
  public static List<GiftItem> all() {
    return ITEMS;
  }

  @Nullable
  public static GiftItem find(@NonNull String id) {
    for (GiftItem item : ITEMS) {
      if (item.id.equals(id)) return item;
    }
    return null;
  }
}
