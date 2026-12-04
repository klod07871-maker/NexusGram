package org.thoughtcrime.securesms.gifts;

import static org.junit.Assert.assertEquals;
import static org.junit.Assert.assertNotNull;
import static org.junit.Assert.assertNull;
import static org.junit.Assert.assertTrue;

import org.junit.Test;

public class GiftCatalogTest {
  @Test
  public void catalogContainsUniqueStableIdsAndNonNegativeCosts() {
    java.util.Set<String> ids = new java.util.HashSet<>();
    for (GiftItem item : GiftCatalog.all()) {
      assertTrue(ids.add(item.id));
      assertTrue(item.testStarCost >= 0);
    }
  }

  @Test
  public void findReturnsMatchingGiftOrNull() {
    assertNotNull(GiftCatalog.find("rose"));
    assertEquals("Корона", GiftCatalog.find("crown").name);
    assertNull(GiftCatalog.find("not-a-gift"));
  }
}
