sub Main(args as object)
    print "=== Task Rendezvous Latency Repro ==="
    screen = CreateObject("roSGScreen")
    port = CreateObject("roMessagePort")
    screen.setMessagePort(port)
    scene = screen.CreateScene("MainScene")
    screen.show()
    scene.busy = args.busy = "true"
    scene.start = true
    for i = 0 to 1000
        msg = wait(20, port)
        if scene.done then exit for
    end for
    print "=== Task Rendezvous Latency Repro Complete ==="
end sub
