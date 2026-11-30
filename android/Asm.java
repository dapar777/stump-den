import java.io.File;

import brut.androlib.mod.SmaliMod;
import com.android.tools.smali.dexlib2.Opcodes;
import com.android.tools.smali.dexlib2.writer.builder.DexBuilder;
import com.android.tools.smali.dexlib2.writer.io.FileDataStore;

/** Assembles smali files into one classes.dex with the assembler that ships inside apktool. Usage: Asm out.dex file.smali... */
public class Asm {
    public static void main(String[] args) throws Exception {
        DexBuilder dex = new DexBuilder(new Opcodes(24, -1));
        for (int i = 1; i < args.length; i++) {
            if (!SmaliMod.assembleSmaliFile(new File(args[i]), dex, 24)) {
                throw new RuntimeException("smali failed: " + args[i]);
            }
        }
        dex.writeTo(new FileDataStore(new File(args[0])));
        System.out.println("dex written: " + args[0]);
    }
}
