package pet.snowrealm.timebox;
import android.app.Activity;
import android.os.Bundle;
import android.content.Intent;
import android.net.Uri;
public class MainActivity extends Activity {
 @Override public void onCreate(Bundle state) {
   super.onCreate(state);
   try {startActivity(new Intent(Intent.ACTION_VIEW, Uri.parse("https://timebox.snowrealm.pet/")));}catch(Exception ignored){}
   finish();
 }
}
