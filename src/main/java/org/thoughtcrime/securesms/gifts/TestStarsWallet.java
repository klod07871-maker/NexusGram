package org.thoughtcrime.securesms.gifts;

import android.content.Context;
import android.content.SharedPreferences;
import androidx.annotation.NonNull;
import org.thoughtcrime.securesms.BuildConfig;

/**
 * Debug-only local test credits. These are not Telegram Stars, money, or transferable currency.
 * Call spend() only after the corresponding gift message has been accepted by send_msg().
 */
public final class TestStarsWallet {
  public static final long INITIAL_BALANCE = 999000L;
  private static final String PREFS = "nexus_gifts_test_wallet";
  private static final String KEY_BALANCE = "balance";

  private TestStarsWallet() {}

  public static boolean isAvailable() {
    return BuildConfig.DEBUG;
  }

  public static long getBalance(@NonNull Context context) {
    if (!isAvailable()) return 0L;
    SharedPreferences prefs = context.getApplicationContext()
        .getSharedPreferences(PREFS, Context.MODE_PRIVATE);
    if (!prefs.contains(KEY_BALANCE)) {
      prefs.edit().putLong(KEY_BALANCE, INITIAL_BALANCE).commit();
    }
    return Math.max(0L, prefs.getLong(KEY_BALANCE, INITIAL_BALANCE));
  }

  /** Deducts test credits. Returns false when disabled or the balance is insufficient. */
  public static synchronized boolean spend(@NonNull Context context, long amount) {
    if (!isAvailable() || amount < 0) return false;
    SharedPreferences prefs = context.getApplicationContext()
        .getSharedPreferences(PREFS, Context.MODE_PRIVATE);
    long balance = getBalance(context);
    if (balance < amount) return false;
    return prefs.edit().putLong(KEY_BALANCE, balance - amount).commit();
  }

  /** Resets the debug wallet for repeatable testing. Never exposed in release builds. */
  public static synchronized boolean resetForDebug(@NonNull Context context) {
    if (!isAvailable()) return false;
    return context.getApplicationContext()
        .getSharedPreferences(PREFS, Context.MODE_PRIVATE)
        .edit().putLong(KEY_BALANCE, INITIAL_BALANCE).commit();
  }
}
