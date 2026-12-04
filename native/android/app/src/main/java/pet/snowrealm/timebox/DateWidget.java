package pet.snowrealm.timebox;
import android.app.PendingIntent;
import android.appwidget.AppWidgetManager;
import android.appwidget.AppWidgetProvider;
import android.content.Context;
import android.content.Intent;
import android.widget.RemoteViews;
import android.icu.util.ChineseCalendar;
import android.icu.util.Calendar;
import android.icu.util.TimeZone;
import java.text.SimpleDateFormat;
import java.util.Date;
import java.util.Locale;
public class DateWidget extends AppWidgetProvider {
 private static final String[] MONTHS={"正","二","三","四","五","六","七","八","九","十","冬","腊"};
 private static final String[] DIGITS={"一","二","三","四","五","六","七","八","九","十"};
 private static String lunarDay(int d) {
   if(d<=10)return "初"+DIGITS[d-1];
   if(d<20)return "十"+DIGITS[d-11];
   if(d==20)return "二十";
   if(d<30)return "廿"+DIGITS[d-21];
   return "三十";
 }
 @Override public void onUpdate(Context context, AppWidgetManager manager, int[] ids) {
   Date now=new Date();SimpleDateFormat day=new SimpleDateFormat("dd",Locale.CHINA),header=new SimpleDateFormat("yyyy年M月 · EEEE",Locale.CHINA);
   day.setTimeZone(java.util.TimeZone.getTimeZone("Asia/Shanghai"));header.setTimeZone(java.util.TimeZone.getTimeZone("Asia/Shanghai"));
   ChineseCalendar lunar=new ChineseCalendar(TimeZone.getTimeZone("Asia/Shanghai"),Locale.CHINA);lunar.setTimeInMillis(now.getTime());
   String label="农历 "+(lunar.get(Calendar.IS_LEAP_MONTH)==1?"闰":"")+MONTHS[lunar.get(Calendar.MONTH)]+"月"+lunarDay(lunar.get(Calendar.DAY_OF_MONTH));
   for(int id:ids){RemoteViews view=new RemoteViews(context.getPackageName(),R.layout.widget_date);
     view.setTextViewText(R.id.widget_month,header.format(now));view.setTextViewText(R.id.widget_day,day.format(now));view.setTextViewText(R.id.widget_lunar,label);
     PendingIntent open=PendingIntent.getActivity(context,id,new Intent(context,MainActivity.class),PendingIntent.FLAG_UPDATE_CURRENT|PendingIntent.FLAG_IMMUTABLE);
     view.setOnClickPendingIntent(R.id.widget_root,open);manager.updateAppWidget(id,view);
   }
 }
}
