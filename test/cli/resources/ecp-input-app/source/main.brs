sub Main()
    screen = CreateObject("roSGScreen")
    port = CreateObject("roMessagePort")
    screen.setMessagePort(port)
    input = CreateObject("roInput")
    input.setMessagePort(port)
    scene = screen.CreateScene("MainScene")
    screen.show()
    scene.observeField("listening", port)
    while true
        msg = wait(0, port)
        if type(msg) = "roSGNodeEvent" and msg.getField() = "listening"
            print "INPUT ready"
        else if type(msg) = "roInputEvent" and msg.isInput()
            print "MAIN got "; msg.getInfo().contentId
        end if
    end while
end sub
