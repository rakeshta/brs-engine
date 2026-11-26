sub Main(args as object)
    print "PROBE|000|boot|start|"
    if args.run <> invalid then print "PROBE|001|run|" + args.run + "|"
    screen = CreateObject("roSGScreen")
    port = CreateObject("roMessagePort")
    screen.setMessagePort(port)
    scene = screen.CreateScene("ProbeScene")
    screen.show()
    scene.observeField("done", port)
    while true
        msg = wait(0, port)
        if type(msg) = "roSGScreenEvent" and msg.isScreenClosed() then return
        if type(msg) = "roSGNodeEvent" and msg.getField() = "done" then
            print "PROBE|999|done|"
            return
        end if
    end while
end sub
