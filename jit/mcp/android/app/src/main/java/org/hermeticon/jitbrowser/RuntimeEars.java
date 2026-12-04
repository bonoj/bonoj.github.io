package org.hermeticon.jitbrowser;

import android.media.AudioFormat;
import android.media.AudioRecord;
import android.media.MediaRecorder;
import java.util.Arrays;

/** Foreground-only acoustic visualization. No files, PCM export, network, or media interception. */
final class RuntimeEars implements AutoCloseable {
    interface Listener { void sample(int rms, int low, int mid, int high); void ended(boolean failed); }
    private static final int RATE = 16000, WINDOW = 1600;
    private volatile boolean running = true;
    private final Listener listener;
    private Thread thread;
    RuntimeEars(Listener listener) { this.listener = listener; }
    synchronized void start() {
        if (thread != null || !running) return;
        thread = new Thread(this::capture, "jit-runtime-ears");
        thread.start();
    }
    private void capture() {
        AudioRecord input = null;
        short[] samples = new short[WINDOW];
        boolean failed = false;
        try {
            int min = AudioRecord.getMinBufferSize(RATE, AudioFormat.CHANNEL_IN_MONO, AudioFormat.ENCODING_PCM_16BIT);
            if (min <= 0) throw new IllegalStateException("unsupported");
            if (!running) return;
            input = new AudioRecord(MediaRecorder.AudioSource.MIC, RATE, AudioFormat.CHANNEL_IN_MONO,
                AudioFormat.ENCODING_PCM_16BIT, Math.max(min, WINDOW * 4));
            if (input.getState() != AudioRecord.STATE_INITIALIZED) throw new IllegalStateException("init");
            if (!running) return;
            input.startRecording();
            if (input.getRecordingState() != AudioRecord.RECORDSTATE_RECORDING) throw new IllegalStateException("not recording");
            int n = 0;
            Bands bands = new Bands();
            while (running) {
                int read = input.read(samples, n, WINDOW - n, AudioRecord.READ_NON_BLOCKING);
                if (read < 0) throw new IllegalStateException("read");
                n += read;
                if (n == WINDOW) {
                    int[] a = bands.measure(samples);
                    Arrays.fill(samples, (short)0);
                    n = 0;
                    if (running) listener.sample(a[0], a[1], a[2], a[3]);
                } else Thread.sleep(15);
            }
        } catch (Exception failure) { failed = running; }
        finally {
            Arrays.fill(samples, (short)0);
            running = false;
            if (input != null) {
                try { if (input.getRecordingState() == AudioRecord.RECORDSTATE_RECORDING) input.stop(); } catch (Exception ignored) {}
                input.release();
            }
            listener.ended(failed);
        }
    }
    /** Approximate broad spectral energy, quantized for visualization, not audio reconstruction. */
    static final class Bands {
        double slow, fast, dc;
        private static final double A = 1-Math.exp(-2*Math.PI*250/RATE), B=1-Math.exp(-2*Math.PI*2000/RATE);
        int[] measure(short[] samples) {
            double total=0,low=0,mid=0,high=0;
            for (short raw : samples) {
                double x=raw/32768.0;
                dc += .002*(x-dc); x-=dc;
                slow += A*(x-slow); fast += B*(x-fast);
                double m=fast-slow,h=x-fast;
                total+=x*x; low+=slow*slow; mid+=m*m; high+=h*h;
            }
            return new int[]{level(total,samples.length),level(low,samples.length),level(mid,samples.length),level(high,samples.length)};
        }
        private static int level(double energy,int n) {
            double rms=Math.sqrt(energy/Math.max(1,n));
            return (int)Math.round(Math.max(0,Math.min(100,(20*Math.log10(Math.max(1e-7,rms))+60)*100/60)));
        }
    }
    @Override public synchronized void close() { running=false; if(thread!=null)thread.interrupt(); }
}
