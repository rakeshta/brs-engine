sub Main()
    print "=== Nested Relay callFunc ==="
    screen = CreateObject("roSGScreen")
    port = CreateObject("roMessagePort")
    screen.setMessagePort(port)
    scene = screen.CreateScene("MainScene")
    screen.show()
    timer = CreateObject("roTimespan")
    while scene.result = "" and timer.totalMilliseconds() < 25000
        wait(20, port)
    end while
    print "RESULT: "; scene.result
    print "=== Nested Relay callFunc Complete ==="
end sub
