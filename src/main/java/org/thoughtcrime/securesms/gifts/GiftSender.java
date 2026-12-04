package org.thoughtcrime.securesms.gifts;

import android.content.Context;
import androidx.annotation.NonNull;
import androidx.annotation.Nullable;
import chat.delta.rpc.Rpc;
import chat.delta.rpc.RpcException;
import chat.delta.rpc.types.MessageData;
import chat.delta.rpc.types.Viewtype;
import java.util.UUID;

/** Sends a gift as a normal Delta Chat text message with a compatible-client envelope. */
public final class GiftSender {
  private GiftSender() {}

  /**
   * Sends the gift to a chat. Test credits are deducted only after send_msg accepts the message.
   * The receiving client can still read the fallback text even if it does not support gifts.
   *
   * @return Delta Chat message ID, or throws RpcException when sending fails.
   */
  public static synchronized int send(
      @NonNull Context context,
      @NonNull Rpc rpc,
      int accountId,
      int chatId,
      @NonNull GiftItem gift,
      @Nullable String note) throws RpcException {
    if (!TestStarsWallet.isAvailable()) {
      throw new IllegalStateException("Gift test sending is available in debug builds only");
    }
    if (TestStarsWallet.getBalance(context) < gift.testStarCost) {
      throw new IllegalStateException("Not enough test Stars");
    }

    GiftMessage giftMessage =
        new GiftMessage(
            UUID.randomUUID().toString(),
            gift.id,
            gift.name,
            gift.rarity,
            note);

    MessageData data = new MessageData();
    data.viewtype = Viewtype.Text;
    data.text = giftMessage.encode();

    int messageId = rpc.sendMsg(accountId, chatId, data);
    if (messageId <= 0) {
      throw new IllegalStateException("Delta Chat did not accept the gift message");
    }
    if (!TestStarsWallet.spend(context, gift.testStarCost)) {
      // The message is already queued; this indicates a local wallet write failure.
      // Do not silently claim that the credits were deducted.
      throw new IllegalStateException("Gift sent, but test balance could not be updated");
    }
    return messageId;
  }
}
