sub Main()
    print "=== Task Socket Wake ==="
    screen = CreateObject("roSGScreen")
    port = CreateObject("roMessagePort")
    screen.setMessagePort(port)
    scene = screen.CreateScene("MainScene")
    screen.show()
    timer = CreateObject("roTimespan")
    while scene.result = "" and timer.totalMilliseconds() < 8000
        wait(20, port)
    end while
    print "RESULT: "; scene.result
    print "=== Task Socket Wake Complete ==="
end sub
