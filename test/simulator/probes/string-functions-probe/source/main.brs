' String Functions Probe - entry point.
'
' Records how a device counts and indexes characters outside the BMP (emoji, flags), combining marks and
' joined emoji in the global string functions and ifString, and how StrI formats negative numbers in other
' radices. Strings are printed with their code points, so the trace does not depend on the console's font.
'
' Trace record shape:
'
'     PROBE|<seq>|<group>|<case>|<result>
sub Main()
    print "PROBE|000|boot|start|"
    ' Gives a telnet client time to reattach after the launch drops the console connections.
    sleep(8000)
    di = CreateObject("roDeviceInfo")
    print "PROBE|000|boot|device|model=" + di.GetModelDisplayName() + " os=" + di.GetOSVersion().major + "." + di.GetOSVersion().minor
    m.seq = 0

    text = "live 🔴 now 🇧🇷"
    emit("text", "codepoints", codes(text))
    emit("global", "Len", Len(text).toStr())
    emit("global", "Left(6)", show(Left(text, 6)))
    emit("global", "Right(2)", show(Right(text, 2)))
    emit("global", "Mid(6,5)", show(Mid(text, 6, 5)))
    emit("global", "Mid(12)", show(Mid(text, 12)))
    emit("global", "Instr(1,now)", Instr(1, text, "now").toStr())
    emit("global", "Instr(7,flagR)", Instr(7, text, "🇷").toStr())
    emit("global", "Asc(red)", Asc("🔴").toStr())
    emit("global", "Chr(128308)", show(Chr(128308)))

    emit("ifString", "Len", text.Len().toStr())
    emit("ifString", "Left(6)", show(text.Left(6)))
    emit("ifString", "Right(2)", show(text.Right(2)))
    emit("ifString", "Mid(5,1)", show(text.Mid(5, 1)))
    emit("ifString", "Mid(11)", show(text.Mid(11)))
    emit("ifString", "Instr(now)", text.Instr("now").toStr())
    emit("ifString", "Instr(6,flagR)", text.Instr(6, "🇷").toStr())
    emit("ifString", "StartsWith(now,7)", text.StartsWith("now", 7).toStr())
    emit("ifString", "EndsWith(red,6)", text.EndsWith("🔴", 6).toStr())
    emit("ifString", "Split(empty).Count", text.Split("").Count().toStr())
    emit("ifString", "Split(empty)[5]", show(text.Split("")[5]))

    s = CreateObject("roString")
    s.SetString(text, 6)
    emit("roString", "SetString(text,6)", show(s.GetString()))
    s.SetString("ab", 2)
    s.AppendString(text, 6)
    emit("roString", "AppendString(text,6)", show(s.GetString()))

    combining = "e" + Chr(769) + "x"
    emit("combining", "Len", Len(combining).toStr())
    emit("combining", "Left(1)", show(Left(combining, 1)))
    family = Chr(128104) + Chr(8205) + Chr(128105) + Chr(8205) + Chr(128103)
    emit("zwj", "Len", Len(family).toStr())
    emit("zwj", "Mid(2,1)", show(Mid(family, 2, 1)))
    emit("bmp", "Len(café)", Len("café").toStr())

    bytes = CreateObject("roByteArray")
    bytes.FromAsciiString(text)
    emit("bytes", "FromAsciiString.Count", bytes.Count().toStr())
    emit("bytes", "ToAsciiString.Len", Len(bytes.ToAsciiString()).toStr())

    for each item in [[-1, 16], [-255, 16], [-1, 2], [-1, 8], [-1, 10], [-1, 36], [255, 16], [-2147483648, 16], [2147483647, 16], [-16777216, 16]]
        emit("StrI", item[0].toStr() + "," + item[1].toStr(), "[" + StrI(item[0], item[1]) + "]")
    end for
    emit("StrI", "LCase(-1,16)", "[" + LCase(StrI(-1, 16)) + "]")
    emit("StrI", "-1 (decimal)", "[" + StrI(-1) + "]")
    try
        emit("ToStr", "(-1).ToStr(%x)", "[" + (-1).ToStr("%x") + "]")
        emit("ToStr", "(-1).ToStr(%08X)", "[" + (-1).ToStr("%08X") + "]")
    catch e
        emit("ToStr", "error", e.message)
    end try

    m.seq++
    print "PROBE|" + m.seq.toStr() + "|done|end|"
    sleep(3000)
end sub

sub emit(group as String, name as String, result as String)
    m.seq++
    print "PROBE|" + m.seq.toStr() + "|" + group + "|" + name + "|" + result
end sub

' The string's code points, so a result reads the same whatever the console shows.
function codes(s as String) as String
    out = ""
    for i = 1 to Len(s)
        if out <> "" then out = out + ","
        out = out + Asc(Mid(s, i, 1)).toStr()
    end for
    return out
end function

function show(s as String) as String
    return "len=" + Len(s).toStr() + " cp=" + codes(s)
end function
