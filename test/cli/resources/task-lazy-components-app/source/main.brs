sub Main()
    print "=== Task Lazy Components ==="
    screen = CreateObject("roSGScreen")
    port = CreateObject("roMessagePort")
    screen.setMessagePort(port)
    scene = screen.CreateScene("Scene")
    screen.show()
    task = CreateObject("roSGNode", "WorkTask")
    task.control = "run"
    while task.result = ""
        wait(10, port)
    end while
    print "RESULT: "; task.result
    print "=== Task Lazy Components Complete ==="
end sub
