package chat.lumo.orion;

import android.app.Activity;
import android.os.Bundle;
import android.net.*;
import android.content.*;
import android.content.pm.ResolveInfo;
import android.graphics.Typeface;
import android.view.Gravity;
import android.widget.*;

public final class MainActivity extends Activity {
    private static final Uri URL = Uri.parse("https://lumo-talk-orion.esteemedberyl257.chatgpt.site/");
    private static final String SERVICE = "android.support.customtabs.action.CustomTabsService";
    private static final String SESSION = "android.support.customtabs.extra.SESSION";
    private TextView message;

    @Override public void onCreate(Bundle state) {
        super.onCreate(state);
        LinearLayout panel = new LinearLayout(this);
        panel.setOrientation(LinearLayout.VERTICAL);
        panel.setGravity(Gravity.CENTER);
        panel.setPadding(dp(28),dp(46),dp(28),dp(46));
        ImageView logo = new ImageView(this);
        logo.setImageResource(R.mipmap.lumo);
        panel.addView(logo,dp(92),dp(92));
        TextView title = new TextView(this);
        title.setText("Люмо");
        title.setTextSize(31);
        title.setTypeface(Typeface.DEFAULT_BOLD);
        title.setTextColor(getColor(R.color.ink));
        title.setPadding(0,dp(18),0,dp(10));
        panel.addView(title);
        message = new TextView(this);
        message.setGravity(Gravity.CENTER);
        message.setTextSize(16);
        message.setTextColor(getColor(R.color.ink));
        message.setPadding(0,0,0,dp(20));
        panel.addView(message);
        Button retry = new Button(this);
        retry.setText("Открыть Люмо");
        retry.setAllCaps(false);
        retry.setOnClickListener(new android.view.View.OnClickListener(){ public void onClick(android.view.View v) { open(); } });
        panel.addView(retry,dp(224),dp(54));
        setContentView(panel);
        if (state == null) open();
        else message.setText("Тёмная тема доступна в настройках чатов. Выберите «Ночь».");
    }

    private int dp(int n) { return Math.round(getResources().getDisplayMetrics().density*n); }

    private void open() {
        ConnectivityManager cm = getSystemService(ConnectivityManager.class);
        if (cm != null && cm.getActiveNetwork() == null) {
            message.setText("Нет подключения к интернету. Проверьте сеть и повторите попытку.");
            return;
        }
        Intent intent = new Intent(Intent.ACTION_VIEW, URL).addCategory(Intent.CATEGORY_BROWSABLE);
        Bundle extras = new Bundle();
        extras.putBinder(SESSION, null);
        intent.putExtras(extras);
        intent.putExtra("android.support.customtabs.extra.TOOLBAR_COLOR",getColor(R.color.surface));
        intent.putExtra("androidx.browser.customtabs.extra.NAVIGATION_BAR_COLOR",getColor(R.color.surface));
        intent.putExtra("android.support.customtabs.extra.TITLE_VISIBILITY",1);
        intent.putExtra("android.support.customtabs.extra.SHARE_MENU_ITEM",true);
        ResolveInfo browser = getPackageManager().resolveActivity(intent, android.content.pm.PackageManager.MATCH_DEFAULT_ONLY);
        if (browser != null && browser.activityInfo != null) {
            String name = browser.activityInfo.packageName;
            if (getPackageManager().resolveService(new Intent(SERVICE).setPackage(name),0)!=null) intent.setPackage(name);
        }
        try {
            startActivity(intent);
            finish();
        } catch (ActivityNotFoundException e) {
            message.setText("Нужен браузер с поддержкой HTTPS. Установите или включите браузер и повторите попытку.");
        }
    }
}
