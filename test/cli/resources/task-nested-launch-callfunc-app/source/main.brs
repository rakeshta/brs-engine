sub Main()
    print "=== Task Nested Launch CallFunc Repro ==="
    screen = CreateObject("roSGScreen")
    port = CreateObject("roMessagePort")
    screen.setMessagePort(port)
    scene = screen.CreateScene("MainScene")
    screen.show()
    called = false
    doneAt = -1
    for i = 0 to 1000
        msg = wait(20, port)
        if not called and scene.agentReady
            scene.callFunc("doPing")
            called = true
        end if
        ' Keep ticking a while so the writer's thread can report what reached it.
        if scene.done and doneAt < 0 then doneAt = i
        if doneAt >= 0 and i - doneAt > 50 then exit for
    end for
    print "=== Task Nested Launch CallFunc Repro Complete ==="
end sub
