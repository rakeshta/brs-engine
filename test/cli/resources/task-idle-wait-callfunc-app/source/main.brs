sub Main()
    print "=== Idle Wait callFunc ==="
    screen = CreateObject("roSGScreen")
    port = CreateObject("roMessagePort")
    screen.setMessagePort(port)
    scene = screen.CreateScene("Scene")
    screen.show()
    ' The agent blocks in wait() on a port that observes none of its fields.
    agent = CreateObject("roSGNode", "AgentTask")
    agent.control = "run"
    while not agent.ready
        wait(10, port)
    end while
    sleep(100)
    print "RESULT: "; agent.callFunc("double", 21)
    print "=== Idle Wait callFunc Complete ==="
end sub
