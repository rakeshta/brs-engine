' App UI Poster Status Probe - entry point.
'
' Puts Posters in each loadStatus on screen, so the ECP app-ui tree (`/query/app-ui`) can be read
' for how it reports them. Prints each Poster's loadStatus as it changes:
'
'     PROBE|<ms since scene init>|status|<poster id>=<loadStatus>
sub Main()
    print "PROBE|0|boot|start"
    CopyFile("pkg:/images/probe.png", "tmp:/probe-copy.png")
    screen = CreateObject("roSGScreen")
    port = CreateObject("roMessagePort")
    screen.setMessagePort(port)
    scene = screen.CreateScene("ProbeScene")
    screen.show()

    while true
        msg = wait(0, port)
        if type(msg) = "roSGScreenEvent"
            if msg.isScreenClosed() then exit while
        end if
    end while
end sub
