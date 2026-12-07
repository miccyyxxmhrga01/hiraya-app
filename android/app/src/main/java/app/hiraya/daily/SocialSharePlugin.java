package app.hiraya.daily;

import android.content.Intent;
import android.content.pm.PackageManager;
import android.net.Uri;
import androidx.core.content.FileProvider;
import com.getcapacitor.JSObject;
import com.getcapacitor.Plugin;
import com.getcapacitor.PluginCall;
import com.getcapacitor.PluginMethod;
import com.getcapacitor.annotation.CapacitorPlugin;
import java.io.File;

@CapacitorPlugin(name = "SocialShare")
public class SocialSharePlugin extends Plugin {

    private boolean isPackageInstalled(PackageManager pm, String packageName) {
        try {
            pm.getPackageInfo(packageName, 0);
            return true;
        } catch (PackageManager.NameNotFoundException e) {
            return false;
        }
    }

    private String resolveInstalledPackage(PackageManager pm, String app) {
        if ("instagram".equals(app)) {
            return isPackageInstalled(pm, "com.instagram.android") ? "com.instagram.android" : null;
        }
        if ("tiktok".equals(app)) {
            if (isPackageInstalled(pm, "com.zhiliaoapp.musically")) return "com.zhiliaoapp.musically";
            if (isPackageInstalled(pm, "com.ss.android.ugc.trill")) return "com.ss.android.ugc.trill";
            return null;
        }
        if ("facebook".equals(app)) {
            if (isPackageInstalled(pm, "com.facebook.katana")) return "com.facebook.katana";
            if (isPackageInstalled(pm, "com.facebook.lite")) return "com.facebook.lite";
            return null;
        }
        return null;
    }

    @PluginMethod
    public void getInstalledSocialApps(PluginCall call) {
        PackageManager pm = getContext().getPackageManager();
        JSObject result = new JSObject();
        result.put("instagram", resolveInstalledPackage(pm, "instagram") != null);
        result.put("tiktok", resolveInstalledPackage(pm, "tiktok") != null);
        result.put("facebook", resolveInstalledPackage(pm, "facebook") != null);
        call.resolve(result);
    }

    @PluginMethod
    public void shareImageToApp(PluginCall call) {
        String app = call.getString("app");
        String filePath = call.getString("filePath");
        String text = call.getString("text", "");

        if (app == null || filePath == null) {
            call.reject("Missing app or filePath");
            return;
        }

        PackageManager pm = getContext().getPackageManager();
        String pkg = resolveInstalledPackage(pm, app);
        if (pkg == null) {
            call.reject("App not installed");
            return;
        }

        try {
            Uri rawUri = Uri.parse(filePath);
            String cleanPath = rawUri.getPath() != null ? rawUri.getPath() : filePath;
            File file = new File(cleanPath);
            Uri contentUri = FileProvider.getUriForFile(
                getContext(),
                getContext().getPackageName() + ".fileprovider",
                file
            );

            getContext().grantUriPermission(pkg, contentUri, Intent.FLAG_GRANT_READ_URI_PERMISSION);

            // Launch direct Instagram Story or Facebook Story composer when available
            if ("instagram".equals(app)) {
                Intent storyIntent = new Intent("com.instagram.share.ADD_TO_STORY");
                storyIntent.setDataAndType(contentUri, "image/png");
                storyIntent.setPackage(pkg);
                storyIntent.addFlags(Intent.FLAG_GRANT_READ_URI_PERMISSION | Intent.FLAG_ACTIVITY_NEW_TASK);
                if (storyIntent.resolveActivity(pm) != null) {
                    getActivity().startActivity(storyIntent);
                    call.resolve();
                    return;
                }
            } else if ("facebook".equals(app) && "com.facebook.katana".equals(pkg)) {
                Intent fbStoryIntent = new Intent("com.facebook.stories.ADD_TO_STORY");
                fbStoryIntent.setDataAndType(contentUri, "image/png");
                fbStoryIntent.setPackage(pkg);
                fbStoryIntent.putExtra("com.facebook.platform.extra.APPLICATION_ID", getContext().getPackageName());
                fbStoryIntent.addFlags(Intent.FLAG_GRANT_READ_URI_PERMISSION | Intent.FLAG_ACTIVITY_NEW_TASK);
                if (fbStoryIntent.resolveActivity(pm) != null) {
                    try {
                        getActivity().startActivity(fbStoryIntent);
                        call.resolve();
                        return;
                    } catch (Exception ignored) {
                        // Fall through to standard Facebook share sheet if Story intent is rejected
                    }
                }
            }

            Intent shareIntent = new Intent(Intent.ACTION_SEND);
            shareIntent.setType("image/png");
            shareIntent.putExtra(Intent.EXTRA_STREAM, contentUri);
            if (text != null && !text.isEmpty()) {
                shareIntent.putExtra(Intent.EXTRA_TEXT, text);
            }
            shareIntent.setPackage(pkg);
            shareIntent.addFlags(Intent.FLAG_GRANT_READ_URI_PERMISSION | Intent.FLAG_ACTIVITY_NEW_TASK);

            getActivity().startActivity(shareIntent);
            call.resolve();
        } catch (Exception e) {
            call.reject("Failed to share image to app: " + e.getMessage());
        }
    }
}
