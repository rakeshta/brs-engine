sub Main()
    print "PROBE|000|boot|start|"
    screen = CreateObject("roSGScreen")
    port = CreateObject("roMessagePort")
    screen.setMessagePort(port)
    print "PROBE|main|node-before-scene|"; type(CreateObject("roSGNode", "Group"))
    scene = screen.CreateScene("ProbeScene")
    screen.show()
    detachedFromMain = CreateObject("roSGNode", "Group")
    print "PROBE|main|after-scene|"; describeScene(detachedFromMain.getScene())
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

function describeScene(value as dynamic) as string
    if value = invalid then return "invalid"
    return value.subtype()
end function
