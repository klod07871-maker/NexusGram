#!/usr/bin/env python3
"""Apply the Signedgram branding patch to the pinned exteraGram checkout."""
import json
import re
import shutil
import sys
from pathlib import Path

root = Path(sys.argv[1])
repo = Path.cwd()
for rel in (
    "TMessagesProj/src/main/res/values/extera.xml",
    "TMessagesProj/src/main/res/values-ru/extera.xml",
):
    path = root / rel
    data = path.read_text(encoding="utf-8")
    updated, count = re.subn(
        r'(<string name="exteraAppName"[^>]*>).*?(</string>)',
        r'\1Signedgram\2',
        data,
        count=1,
    )
    if count != 1:
        raise SystemExit(f"Could not safely rebrand app name in {rel}")
    path.write_text(updated, encoding="utf-8")

prefs = root / "TMessagesProj/src/main/java/com/exteragram/messenger/preferences/MainPreferencesActivity.kt"
data = prefs.read_text(encoding="utf-8")
old_enum = "        SOURCE_CODE;\n\n        val id: Int = ordinal + 1"
new_enum = "        SOURCE_CODE,\n        UPSTREAM_SOURCE;\n\n        val id: Int = ordinal + 1"
if old_enum not in data:
    raise SystemExit("Could not locate preference enum for attribution patch")
data = data.replace(old_enum, new_enum, 1)

old_row = '        items.add(uButton(PreferenceItem.SOURCE_CODE, getString(R.string.SourceCode), R.drawable.msg_delete, "GitHub", showDivider = false, linkAlias = "sourceCode"))'
new_row = old_row + '\n        items.add(uButton(PreferenceItem.UPSTREAM_SOURCE, "Based on exteraGram", R.drawable.msg_delete, "Original project", showDivider = false, linkAlias = "upstream"))'
if old_row not in data:
    raise SystemExit("Could not locate source-code link row")
data = data.replace(old_row, new_row, 1)

old_click = '            PreferenceItem.SOURCE_CODE -> Browser.openUrl(parentActivity, "https://github.com/exteraSquad/exteraGram")'
new_click = '            PreferenceItem.SOURCE_CODE -> Browser.openUrl(parentActivity, "https://github.com/klod07871-maker/NexusGram")\n            PreferenceItem.UPSTREAM_SOURCE -> Browser.openUrl(parentActivity, "https://github.com/exteraSquad/exteraGram")'
if old_click not in data:
    raise SystemExit("Could not locate source-code click handler")
data = data.replace(old_click, new_click, 1)
prefs.write_text(data, encoding="utf-8")

# Signedgram is not the upstream beta app. Avoid references to beta-only
# mipmap resources that are not present in this pinned source checkout.
app_icon = root / "TMessagesProj/src/main/java/com/exteragram/messenger/appicons/AppIcon.java"
icon_data = app_icon.read_text(encoding="utf-8")
old_background = "return isDefault() && BuildVars.isBetaApp() ? R.mipmap.ic_launcher_beta_background : background;"
old_foreground = "return isDefault() && BuildVars.isBetaApp() ? R.mipmap.ic_launcher_beta_foreground : foreground;"
if old_background not in icon_data or old_foreground not in icon_data:
    raise SystemExit("Could not safely locate beta-only launcher icon fallbacks")
icon_data = icon_data.replace(old_background, "return background;", 1)
icon_data = icon_data.replace(old_foreground, "return foreground;", 1)
app_icon.write_text(icon_data, encoding="utf-8")

registry = root / "TMessagesProj/appicons/icons.json"
icons = json.loads(registry.read_text(encoding="utf-8"))
def items_default():
    return {
        "id": "default",
        "resource": "ic_launcher",
        "component": "DefaultIcon",
        "title": "Signedgram",
        "description": "Independent client based on exteraGram",
        "background": "#090B10",
        "round": True,
        "author": "signedgram",
        "authorName": "Signedgram",
    }
items = icons.get("icons", [])

# AppIconsSpec lowercases author names before resolving their asset folders.
# Preserve upstream icons whose author folder uses mixed-case spelling.
for item in items:
    author = (item.get("author") or "").strip()
    if author and author != author.lower():
        source_dir = root / "TMessagesProj/appicons" / author
        normalized_dir = root / "TMessagesProj/appicons" / author.lower()
        if source_dir.is_dir():
            shutil.copytree(source_dir, normalized_dir, dirs_exist_ok=True)
    # The upstream registry has contributed icons (including "avatar")
    # without a background; the generator rejects those entries.
    item.setdefault("background", "@color/ic_background")

if not items or items[0].get("id") != "default":
    raise SystemExit("Unexpected launcher icon registry layout")
items[0] = items_default()
icons["icons"] = items
registry.write_text(json.dumps(icons, ensure_ascii=False, indent=2) + "\n", encoding="utf-8")

icon_dir = root / "TMessagesProj/appicons/signedgram/default"
icon_dir.mkdir(parents=True, exist_ok=True)
shutil.copy2(repo / "branding/signedgram-foreground.svg", icon_dir / "ic_launcher_foreground.svg")

# Signedgram interface pass: clearer settings hierarchy and a focused dark chat palette.
def patch_text_file(relative_path, replacements):
    path = root / relative_path
    content = path.read_text(encoding="utf-8")
    for old, new in replacements:
        if old not in content:
            raise SystemExit(f"Could not safely apply Signedgram UI patch in {relative_path}: {old[:90]!r}")
        content = content.replace(old, new, 1)
    path.write_text(content, encoding="utf-8")

patch_text_file(
    "TMessagesProj/src/main/java/com/exteragram/messenger/preferences/MainPreferencesActivity.kt",
    [
        ('items.add(UItem.asHeader(getString(R.string.Categories)))',
         'items.add(UItem.asHeader("SIGNEDGRAM  /  PREFERENCES"))'),
        ('items.add(uButton(PreferenceItem.GENERAL_CATEGORY, getString(R.string.General), R.drawable.msg_media, linkAlias = "general"))',
         'items.add(uButton(PreferenceItem.GENERAL_CATEGORY, getString(R.string.General), R.drawable.msg_media, subtext = "Privacy, language and account controls", linkAlias = "general"))'),
        ('items.add(uButton(PreferenceItem.APPEARANCE_CATEGORY, getString(R.string.Appearance), R.drawable.msg_theme, linkAlias = "appearance"))',
         'items.add(uButton(PreferenceItem.APPEARANCE_CATEGORY, getString(R.string.Appearance), R.drawable.msg_theme, subtext = "Colors, icons and interface layout", linkAlias = "appearance"))'),
        ('items.add(uButton(PreferenceItem.CHATS_CATEGORY, getString(R.string.SearchAllChatsShort), R.drawable.msg_discussion, linkAlias = "chats"))',
         'items.add(uButton(PreferenceItem.CHATS_CATEGORY, "Chats & messages", R.drawable.msg_discussion, subtext = "Message appearance, gestures and chat tools", linkAlias = "chats"))'),
        ('items.add(uButton(PreferenceItem.OTHER_CATEGORY, getString(R.string.LocalOther), R.drawable.msg_fave, linkAlias = "other"))',
         'items.add(uButton(PreferenceItem.OTHER_CATEGORY, getString(R.string.LocalOther), R.drawable.msg_fave, subtext = "Extra controls and app information", linkAlias = "other"))'),
        ('items.add(UItem.asHeader(getString(R.string.Links)))',
         'items.add(UItem.asHeader("ABOUT  /  COMMUNITY"))'),
    ]
)

patch_text_file(
    "TMessagesProj/src/main/java/com/exteragram/messenger/preferences/chats/ChatsPreferencesActivity.kt",
    [
        ('override fun getTitle(): String = getString(R.string.SearchAllChatsShort)',
         'override fun getTitle(): String = "Chats & messages"'),
        ('items.add(UItem.asHeader(getString(R.string.MessagesChartTitle)))',
         'items.add(UItem.asHeader("SIGNEDGRAM  /  MESSAGE DESIGN"))'),
        ('items.add(UItem.asCustom(ChatsItem.MESSAGES_PREVIEW.id, messagesPreviewCell))',
         'items.add(UItem.asCustom(ChatsItem.MESSAGES_PREVIEW.id, messagesPreviewCell))\n        items.add(UItem.asShadow("Preview your message layout, then tune compactness, labels and message actions below."))'),
    ]
)

theme_path = root / "TMessagesProj/src/main/assets/night.attheme"
theme_lines = theme_path.read_text(encoding="utf-8").splitlines()
palette = {
    "windowBackgroundGray": "0D1117",
    "windowBackgroundWhite": "151C25",
    "windowBackgroundWhiteBlackText": "E6EDF3",
    "chat_inBubble": "1B2430",
    "chat_outBubble": "243B53",
    "chat_messageTextIn": "F1F5F9",
    "chat_messageTextOut": "F1F5F9",
    "chat_inReplyLine": "55C2B9",
    "chat_outReplyLine": "7CC8E8",
    "chat_inTimeText": "9AA9B8",
    "chat_outTimeText": "B8D5E8",
}
def signed_color(value):
    number = int(value, 16)
    return number - 0x100000000 if number >= 0x80000000 else number
found = set()
for index, line in enumerate(theme_lines):
    if "=" not in line:
        continue
    key = line.split("=", 1)[0]
    if key in palette:
        theme_lines[index] = f"{key}={signed_color(palette[key])}"
        found.add(key)
missing = set(palette) - found
if missing:
    raise SystemExit("Could not safely update Signedgram night palette keys: " + ", ".join(sorted(missing)))
theme_path.write_text("\n".join(theme_lines) + "\n", encoding="utf-8")

print("Applied Signedgram branding, redesigned settings hierarchy, chat preview section, and dark message palette.")

print("Applied Signedgram name, icon registry, and visible exteraGram attribution.")
