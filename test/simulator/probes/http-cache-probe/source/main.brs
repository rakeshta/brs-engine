' Requests serve.mjs's hit counters three times each, synchronously and through a port, and prints each
' answer. A cached response repeats the previous body; a request that reached the server counts up.
sub Main(args as Dynamic)
    server = "http://127.0.0.1:8797"
    if args.server <> invalid then server = args.server
    print "PROBE|000|boot|start|" + server
    for each path in ["/cached", "/plain"]
        for i = 1 to 3
            print "PROBE|sync|" + path + "|" + Str(i).Trim() + "|" + fetchSync(server + path)
        end for
        for i = 1 to 3
            print "PROBE|async|" + path + "|" + Str(i).Trim() + "|" + fetchAsync(server + path)
        end for
    end for
    print "PROBE|999|done|"
end sub

function fetchSync(url as String) as String
    transfer = CreateObject("roUrlTransfer")
    transfer.SetUrl(url)
    return transfer.GetToString()
end function

function fetchAsync(url as String) as String
    port = CreateObject("roMessagePort")
    transfer = CreateObject("roUrlTransfer")
    transfer.SetPort(port)
    transfer.SetUrl(url)
    if NOT transfer.AsyncGetToString() then return "not-started"
    msg = Wait(10000, port)
    if type(msg) <> "roUrlEvent" then return "timeout"
    headers = msg.GetResponseHeaders()
    return msg.GetString() + "|status=" + Str(msg.GetResponseCode()).Trim() + "|cache-control=" + headerOf(headers, "cache-control")
end function

function headerOf(headers as Object, name as String) as String
    if headers = invalid then return ""
    for each key in headers
        if LCase(key) = name then return headers[key]
    end for
    return ""
end function
