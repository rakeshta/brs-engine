sub Main()
    print "=== Task Remote Echo ==="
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
    print "=== Task Remote Echo Complete ==="
end sub
