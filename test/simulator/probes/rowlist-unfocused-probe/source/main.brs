' RowList Unfocused Probe - entry point.
'
' Records which item-component focus fields a RowList writes while it does not have focus, and when it
' gains and loses it. See README.md for the scripted capture (drive.sh answers the PROBE|<seq>|await| lines).
'
' Trace record shapes:
'
'     PROBE|<seq>|<phase>|snap|list=<id> row=<r> col=<c> <field=value ...>
'     PROBE|<seq>|<phase>|chg|t=<ms> list=<id> row=<r> col=<c> <field>=<value>
sub Main()
    print "PROBE|000|boot|start|"
    ' Gives a telnet client time to reattach after the launch drops the console connections.
    sleep(8000)
    di = CreateObject("roDeviceInfo")
    print "PROBE|000|boot|device|model=" + di.GetModelDisplayName() + " os=" + di.GetOSVersion().major + "." + di.GetOSVersion().minor

    screen = CreateObject("roSGScreen")
    port = CreateObject("roMessagePort")
    screen.setMessagePort(port)
    m.global = screen.getGlobalNode()
    m.global.addFields({ probeSeq: 0, probePhase: "init", probeItems: [] })
    scene = screen.CreateScene("ProbeScene")
    screen.show()

    while true
        msg = wait(500, port)
        if type(msg) = "roSGScreenEvent"
            if msg.isScreenClosed() then exit while
        end if
        if scene.probeExit then exit while
    end while

    print "PROBE|999|boot|end|"
    sleep(3000)
end sub
