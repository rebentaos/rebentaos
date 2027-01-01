package cat.rebentaos.app;

import android.content.ContentResolver;
import android.content.Context;
import android.graphics.Bitmap;
import android.graphics.BitmapFactory;
import android.graphics.Canvas;
import android.graphics.Color;
import android.graphics.ImageDecoder;
import android.graphics.Matrix;
import android.graphics.Paint;
import android.graphics.Rect;
import android.media.ExifInterface;
import android.net.Uri;
import android.os.Build;
import android.util.Base64;
import java.io.ByteArrayOutputStream;
import java.io.IOException;
import java.io.InputStream;

/** Convert just the user-selected image to a small, metadata-free profile JPEG. */
final class PetPhoto {
    private static final int MAX_SIDE = 1024;
    private static final int MAX_BYTES = 74970;

    private PetPhoto() {}

    static String read(Context context, Uri uri) throws IOException {
        if (!"content".equals(uri.getScheme())) throw new IOException("Not a picked image");
        ContentResolver resolver = context.getContentResolver();
        String type = resolver.getType(uri);
        if (type != null && !type.startsWith("image/")) throw new IOException("Not an image");

        Bitmap source = Build.VERSION.SDK_INT >= 28 ? decodeModern(resolver, uri) : decodeLegacy(resolver, uri);
        if (source == null) throw new IOException("Unreadable image");
        try {
            int side = Math.min(source.getWidth(), source.getHeight());
            if (side < 1) throw new IOException("Empty image");
            int left = (source.getWidth() - side) / 2;
            int top = (source.getHeight() - side) / 2;
            Rect crop = new Rect(left, top, left + side, top + side);
            Paint paint = new Paint(Paint.ANTI_ALIAS_FLAG | Paint.FILTER_BITMAP_FLAG);
            for (int size : new int[]{256, 192, 128}) {
                Bitmap square = Bitmap.createBitmap(size, size, Bitmap.Config.ARGB_8888);
                try {
                    Canvas canvas = new Canvas(square);
                    canvas.drawColor(Color.rgb(245, 231, 223));
                    canvas.drawBitmap(source, crop, new Rect(0, 0, size, size), paint);
                    for (int quality : new int[]{86, 70, 50}) {
                        ByteArrayOutputStream buffer = new ByteArrayOutputStream();
                        if (!square.compress(Bitmap.CompressFormat.JPEG, quality, buffer)) continue;
                        if (buffer.size() <= MAX_BYTES) {
                            return "data:image/jpeg;base64," +
                                Base64.encodeToString(buffer.toByteArray(), Base64.NO_WRAP);
                        }
                    }
                } finally { square.recycle(); }
            }
            throw new IOException("Profile image too large");
        } finally { source.recycle(); }
    }

    private static Bitmap decodeModern(ContentResolver resolver, Uri uri) throws IOException {
        return ImageDecoder.decodeBitmap(ImageDecoder.createSource(resolver, uri), (decoder, info, src) -> {
            int width = info.getSize().getWidth(), height = info.getSize().getHeight();
            double scale = Math.min(1.0, (double)MAX_SIDE / Math.max(width, height));
            decoder.setAllocator(ImageDecoder.ALLOCATOR_SOFTWARE);
            decoder.setTargetSize(Math.max(1, (int)Math.round(width * scale)),
                                  Math.max(1, (int)Math.round(height * scale)));
        });
    }

    private static Bitmap decodeLegacy(ContentResolver resolver, Uri uri) throws IOException {
        BitmapFactory.Options bounds = new BitmapFactory.Options();
        bounds.inJustDecodeBounds = true;
        try (InputStream input = resolver.openInputStream(uri)) {
            if (input == null) throw new IOException("No image stream");
            BitmapFactory.decodeStream(input, null, bounds);
        }
        if (bounds.outWidth < 1 || bounds.outHeight < 1) throw new IOException("Invalid dimensions");
        int sample = 1;
        while (Math.max(bounds.outWidth, bounds.outHeight) / sample > MAX_SIDE) sample *= 2;
        BitmapFactory.Options options = new BitmapFactory.Options();
        options.inSampleSize = sample;
        options.inPreferredConfig = Bitmap.Config.ARGB_8888;
        Bitmap bitmap;
        try (InputStream input = resolver.openInputStream(uri)) {
            if (input == null) throw new IOException("No image stream");
            bitmap = BitmapFactory.decodeStream(input, null, options);
        }
        if (bitmap == null) throw new IOException("Unreadable image");
        // Correct camera orientation on pre-Android 9 devices.
        Matrix matrix = new Matrix();
        try (InputStream input = resolver.openInputStream(uri)) {
            if (input != null) {
                int orientation = new ExifInterface(input).getAttributeInt(
                    ExifInterface.TAG_ORIENTATION, ExifInterface.ORIENTATION_NORMAL);
                switch (orientation) {
                    case ExifInterface.ORIENTATION_FLIP_HORIZONTAL: matrix.setScale(-1, 1); break;
                    case ExifInterface.ORIENTATION_ROTATE_180: matrix.setRotate(180); break;
                    case ExifInterface.ORIENTATION_FLIP_VERTICAL: matrix.setScale(1, -1); break;
                    case ExifInterface.ORIENTATION_TRANSPOSE: matrix.setRotate(90); matrix.postScale(-1, 1); break;
                    case ExifInterface.ORIENTATION_ROTATE_90: matrix.setRotate(90); break;
                    case ExifInterface.ORIENTATION_TRANSVERSE: matrix.setRotate(-90); matrix.postScale(-1, 1); break;
                    case ExifInterface.ORIENTATION_ROTATE_270: matrix.setRotate(-90); break;
                    default: break;
                }
            }
        } catch (Exception ignored) { }
        if (!matrix.isIdentity()) {
            Bitmap corrected = Bitmap.createBitmap(bitmap, 0, 0, bitmap.getWidth(), bitmap.getHeight(), matrix, true);
            if (corrected != bitmap) bitmap.recycle();
            return corrected;
        }
        return bitmap;
    }
}
