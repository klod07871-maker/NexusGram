package org.thoughtcrime.securesms.gifts;

import android.text.TextUtils;
import androidx.annotation.NonNull;
import androidx.annotation.Nullable;
import org.json.JSONException;
import org.json.JSONObject;

/**
 * Versioned gift-transfer envelope carried inside an ordinary Delta Chat text message.
 * Unknown or malformed envelopes must remain readable as regular text in the chat.
 */
public final class GiftMessage {
  public static final String PREFIX = "[[NEXUS_GIFT_V1]]";
  public static final int SCHEMA_VERSION = 1;

  @NonNull public final String transferId;
  @NonNull public final String giftId;
  @NonNull public final String displayName;
  @NonNull public final String rarity;
  @NonNull public final String note;

  public GiftMessage(
      @NonNull String transferId,
      @NonNull String giftId,
      @NonNull String displayName,
      @NonNull String rarity,
      @Nullable String note) {
    String safeNote = note == null ? "" : note;
    if (TextUtils.isEmpty(transferId) || TextUtils.isEmpty(giftId)
        || TextUtils.isEmpty(displayName) || TextUtils.isEmpty(rarity)) {
      throw new IllegalArgumentException("Required gift fields are missing");
    }
    if (transferId.length() > 128 || giftId.length() > 64
        || displayName.length() > 80 || rarity.length() > 40 || safeNote.length() > 500) {
      throw new IllegalArgumentException("Gift field exceeds the supported length");
    }
    this.transferId = transferId;
    this.giftId = giftId;
    this.displayName = displayName;
    this.rarity = rarity;
    this.note = safeNote;
  }

  @NonNull
  public String encode() {
    JSONObject json = new JSONObject();
    try {
      json.put("v", SCHEMA_VERSION);
      json.put("transfer_id", transferId);
      json.put("gift_id", giftId);
      json.put("name", displayName);
      json.put("rarity", rarity);
      json.put("note", note);
    } catch (JSONException impossible) {
      throw new IllegalStateException(impossible);
    }
    return PREFIX + json.toString()
        + "\nПодарок: " + displayName + " " + rarity
        + (note.isEmpty() ? "" : "\n" + note);
  }

  @Nullable
  public static GiftMessage parse(@Nullable String text) {
    if (text == null || !text.startsWith(PREFIX)) return null;
    int end = text.indexOf('\n');
    String payload = end < 0 ? text.substring(PREFIX.length())
        : text.substring(PREFIX.length(), end);
    try {
      JSONObject json = new JSONObject(payload);
      if (json.optInt("v", -1) != SCHEMA_VERSION) return null;
      String transferId = json.optString("transfer_id", "");
      String giftId = json.optString("gift_id", "");
      String name = json.optString("name", "");
      String rarity = json.optString("rarity", "");
      String note = json.optString("note", "");
      if (transferId.length() > 128 || giftId.length() > 64
          || name.length() > 80 || rarity.length() > 40 || note.length() > 500) {
        return null;
      }
      return new GiftMessage(transferId, giftId, name, rarity, note);
    } catch (JSONException | IllegalArgumentException invalid) {
      return null;
    }
  }
}
