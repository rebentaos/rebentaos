package cat.rebentaos.app;

import android.Manifest;
import android.app.Notification;
import android.app.NotificationChannel;
import android.app.NotificationManager;
import android.app.PendingIntent;
import android.content.Context;
import android.content.Intent;
import android.content.pm.PackageManager;
import android.os.Build;
import com.google.firebase.messaging.FirebaseMessaging;
import com.google.firebase.messaging.FirebaseMessagingService;
import com.google.firebase.messaging.RemoteMessage;

public class RebentaosMessagingService extends FirebaseMessagingService {
    static final String TOPIC = "rebentaos_avisos_v1", CHANNEL = "rebentaos_avisos";
    static boolean optedIn(Context context) {
        return context.getSharedPreferences("rebentaos-push", MODE_PRIVATE).getBoolean("enabled", false);
    }
    static void setOptedIn(Context context, boolean value) {
        context.getSharedPreferences("rebentaos-push", MODE_PRIVATE).edit().putBoolean("enabled", value).apply();
    }
    static boolean permission(Context context) {
        NotificationManager manager = context.getSystemService(NotificationManager.class);
        return (Build.VERSION.SDK_INT < 33 || context.checkSelfPermission(Manifest.permission.POST_NOTIFICATIONS)==PackageManager.PERMISSION_GRANTED)
            && manager.areNotificationsEnabled()
            && (Build.VERSION.SDK_INT < 26 || manager.getNotificationChannel(CHANNEL) == null
                || manager.getNotificationChannel(CHANNEL).getImportance() != NotificationManager.IMPORTANCE_NONE);
    }
    static void createChannel(Context context) {
        if (Build.VERSION.SDK_INT >= 26) {
            NotificationChannel channel = new NotificationChannel(CHANNEL,"Avisos de Rebentaos",NotificationManager.IMPORTANCE_HIGH);
            channel.setDescription("Nous vídeos, directes i anuncis dels Rebentaos");
            context.getSystemService(NotificationManager.class).createNotificationChannel(channel);
        }
    }
    @Override public void onNewToken(String token) {
        if (optedIn(this)) FirebaseMessaging.getInstance().subscribeToTopic(TOPIC);
    }
    @Override public void onMessageReceived(RemoteMessage message) {
        if (!optedIn(this)||!permission(this)||message.getNotification()==null) return;
        createChannel(this);
        String url=message.getData().get("url");
        String eventId=message.getData().get("eventId");
        int id=(eventId==null?String.valueOf(System.currentTimeMillis()):eventId).hashCode();
        Intent intent=new Intent(this,MainActivity.class).addFlags(Intent.FLAG_ACTIVITY_CLEAR_TOP|Intent.FLAG_ACTIVITY_SINGLE_TOP);
        if(url!=null)intent.putExtra("url",url);
        PendingIntent tap=PendingIntent.getActivity(this,id,intent,PendingIntent.FLAG_UPDATE_CURRENT|PendingIntent.FLAG_IMMUTABLE);
        Notification.Builder builder=Build.VERSION.SDK_INT>=26?new Notification.Builder(this,CHANNEL):new Notification.Builder(this);
        if (Build.VERSION.SDK_INT < 26) builder.setPriority(Notification.PRIORITY_HIGH).setDefaults(Notification.DEFAULT_ALL);
        String title=message.getNotification().getTitle(),body=message.getNotification().getBody();
        Notification notification=builder.setSmallIcon(R.drawable.ic_notification)
            .setContentTitle(title==null?"Rebentaos":title).setContentText(body)
            .setStyle(new Notification.BigTextStyle().bigText(body)).setAutoCancel(true)
            .setContentIntent(tap).build();
        getSystemService(NotificationManager.class).notify(id,notification);
    }
}
