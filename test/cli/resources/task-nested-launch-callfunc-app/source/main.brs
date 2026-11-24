sub Main()
    print "=== Task Nested Launch CallFunc Repro ==="
    screen = CreateObject("roSGScreen")
    port = CreateObject("roMessagePort")
    screen.setMessagePort(port)
    scene = screen.CreateScene("MainScene")
    screen.show()
    called = false
    for i = 0 to 1000
        msg = wait(20, port)
        if not called and scene.agentReady
            scene.callFunc("doPing")
            called = true
        end if
        if scene.done then exit for
    end for
    print "=== Task Nested Launch CallFunc Repro Complete ==="
end sub
