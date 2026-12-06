package com.mediclaunch.app;

import android.app.Notification;
import android.app.NotificationChannel;
import android.app.NotificationManager;
import android.content.pm.PackageManager;
import android.app.PendingIntent;
import android.content.Intent;
import android.content.SharedPreferences;
import android.net.Uri;
import android.os.Build;

import com.google.firebase.messaging.FirebaseMessagingService;
import com.google.firebase.messaging.RemoteMessage;

import java.util.Map;

public class MedicFirebaseMessagingService extends FirebaseMessagingService {

    private static final String CHANNEL_ID = "medic_launch_updates";

    @Override
    public void onNewToken(String token) {
        super.onNewToken(token);

        SharedPreferences preferences =
                getSharedPreferences("medic_launch_fcm", MODE_PRIVATE);

        preferences.edit().putString("fcm_token", token).apply();
    }

    @Override
    public void onMessageReceived(RemoteMessage remoteMessage) {
        super.onMessageReceived(remoteMessage);

        Map<String, String> data = remoteMessage.getData();

        String title = data.get("title");
        String body = data.get("body");
        String requestId = data.get("requestId");
        String responseId = data.get("responseId");
        String type = data.get("type");

        if (title == null || title.trim().isEmpty()) {
            title = "Medic Launch";
        }

        if (body == null || body.trim().isEmpty()) {
            body = "You have a new update.";
        }

        createNotificationChannel();

        Intent intent = new Intent(this, MainActivity.class);
        intent.addFlags(Intent.FLAG_ACTIVITY_CLEAR_TOP
                | Intent.FLAG_ACTIVITY_SINGLE_TOP);

        intent.putExtra("medic_notification", true);
        intent.putExtra("requestId", requestId);
        intent.putExtra("responseId", responseId);
        intent.putExtra("notificationType", type);

        intent.setData(Uri.parse(
                "mediclaunch://notification/"
                        + (requestId == null ? "general" : requestId)
                        + "/"
                        + System.currentTimeMillis()
        ));

        PendingIntent pendingIntent = PendingIntent.getActivity(
                this,
                (int) System.currentTimeMillis(),
                intent,
                PendingIntent.FLAG_UPDATE_CURRENT
                        | PendingIntent.FLAG_IMMUTABLE
        );

        Notification.Builder builder;

        if (Build.VERSION.SDK_INT >= Build.VERSION_CODES.O) {
            builder = new Notification.Builder(this, CHANNEL_ID);
        } else {
            builder = new Notification.Builder(this);
        }

        Notification notification = builder
                .setSmallIcon(android.R.drawable.ic_dialog_info)
                .setContentTitle(title)
                .setContentText(body)
                .setStyle(new Notification.BigTextStyle().bigText(body))
                .setAutoCancel(true)
                .setContentIntent(pendingIntent)
                .setPriority(Notification.PRIORITY_HIGH)
                .build();

        NotificationManager manager =
                (NotificationManager) getSystemService(NOTIFICATION_SERVICE);

        
        if (manager != null) {
            if (Build.VERSION.SDK_INT >= Build.VERSION_CODES.TIRAMISU
                    && checkSelfPermission(android.Manifest.permission.POST_NOTIFICATIONS)
                    != PackageManager.PERMISSION_GRANTED) {
                return;
            }

            manager.notify(
                    (int) (System.currentTimeMillis() & 0x7fffffff),
                    notification
            );
        }
    }

    private void createNotificationChannel() {
        if (Build.VERSION.SDK_INT >= Build.VERSION_CODES.O) {
            NotificationChannel channel = new NotificationChannel(
                    CHANNEL_ID,
                    "Medic Launch Updates",
                    NotificationManager.IMPORTANCE_HIGH
            );

            channel.setDescription(
                    "Medicine requests and verified pharmacy responses"
            );

            NotificationManager manager =
                    getSystemService(NotificationManager.class);

            if (manager != null) {
                manager.createNotificationChannel(channel);
            }
        }
    }
}